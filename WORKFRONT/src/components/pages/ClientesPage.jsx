import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Fab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow, Chip, IconButton,CircularProgress,Alert,Dialog,  DialogTitle, DialogContent,
DialogActions,Button,
  Snackbar, TextField,  Grid,MenuItem,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Work as WorkIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../organisms/DashboardLayout';
import Card from '../atoms/Card';
import { clienteService } from '../../api/clienteService';
import { trabajadorService } from '../../api/trabajadorService';

const ClientesPage = () => {
  const [clientes, setClientes] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Estados para eliminación
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  
  // Estados para edición
  const [editDialog, setEditDialog] = useState(false);
  const [clienteToEdit, setClienteToEdit] = useState(null);
  const [editFormData, setEditFormData] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    status: 'activo',
    trabajadorAsignado: ''
  });
  const [updating, setUpdating] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [clientesData, trabajadoresData] = await Promise.all([
        clienteService.getClientes(),
        trabajadorService.getTrabajadores()
      ]);
      setClientes(clientesData);
      setTrabajadores(trabajadoresData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };


  // Funciones para eliminación
  const handleDeleteClick = (cliente) => {
    setClienteToDelete(cliente);
    setDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!clienteToDelete) return;

    setDeleting(true);
    try {
      await clienteService.deleteCliente(clienteToDelete._id);
      
      // Actualizar la lista local
      setClientes(clientes.filter(c => c._id !== clienteToDelete._id));
      
      setSuccess(`Cliente "${clienteToDelete.nombre}" eliminado correctamente`);
      setDeleteDialog(false);
      setClienteToDelete(null);
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      setError(error.message || 'Error al eliminar el cliente');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog(false);
    setClienteToDelete(null);
  };

  // Funciones para edición
  const handleEditClick = (cliente) => {
    setClienteToEdit(cliente);
    setEditFormData({
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      direccion: cliente.direccion,
      status: cliente.status || 'activo',
      trabajadorAsignado: cliente.trabajadorAsignado?._id || ''
    });
    setEditDialog(true);
  };

  const handleEditChange = (field, value) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEditSubmit = async () => {
    if (!clienteToEdit) return;

    setUpdating(true);
    try {
      const clienteActualizado = await clienteService.updateCliente(
        clienteToEdit._id, 
        editFormData
      );
      
      // Actualizar la lista local
      setClientes(clientes.map(c => 
        c._id === clienteToEdit._id ? clienteActualizado : c
      ));
      
      setSuccess(`Cliente "${clienteActualizado.nombre}" actualizado correctamente`);
      setEditDialog(false);
      setClienteToEdit(null);
    } catch (error) {
      console.error('Error al actualizar cliente:', error);
      setError(error.message || 'Error al actualizar el cliente');
    } finally {
      setUpdating(false);
    }
  };

  const handleEditCancel = () => {
    setEditDialog(false);
    setClienteToEdit(null);
  };

  // Funciones de utilidad
  const getStatusColor = (status) => {
    const colors = {
      activo: 'success',
      moroso: 'error',
      bloqueado: 'warning',
      renovacion: 'info'
    };
    return colors[status] || 'default';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  const handleCloseSnackbar = () => {
    setSuccess('');
    setError('');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  const trabajadoresOptions = trabajadores.map(t => ({
    value: t._id,
    label: t.nombreCompleto
  }));

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e3c72' }}>
           Clientes {clientes.length}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        {clientes.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <PersonIcon sx={{ fontSize: 64, mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 2 }}>
              No hay clientes registrados
            </Typography>
            <Typography>
              Haz clic en el botón "+" para registrar el primer cliente
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nombre</strong></TableCell>
                  <TableCell><strong>Teléfono</strong></TableCell>
                  <TableCell><strong>Dirección</strong></TableCell>
                  <TableCell><strong>Aval</strong></TableCell>
                  <TableCell><strong>Trabajador</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Registro</strong></TableCell>
                  <TableCell><strong>Acciones</strong></TableCell>
                  

                </TableRow>
              </TableHead>
              <TableBody>
                {clientes.map((cliente) => (
                  <TableRow key={cliente._id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {cliente.nombre}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PhoneIcon fontSize="small" color="action" />
                        {cliente.telefono}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {cliente.direccion}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {cliente.aval ? (
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {cliente.aval.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {cliente.aval.telefono}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Sin aval
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {cliente.trabajadorAsignado ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <WorkIcon fontSize="small" color="action" />
                          <Typography variant="body2">
                            {cliente.trabajadorAsignado.nombreCompleto}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Sin asignar
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={cliente.status || 'activo'}
                        color={getStatusColor(cliente.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(cliente.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Editar cliente">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleEditClick(cliente)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar cliente">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteClick(cliente)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Dialog de Confirmación para Eliminar */}
      <Dialog open={deleteDialog} onClose={handleDeleteCancel} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DeleteIcon color="error" />
          Confirmar Eliminación
        </DialogTitle>
        <DialogContent>
          {clienteToDelete && (
            <Box>
              <Typography variant="body1" gutterBottom>
                ¿Estás seguro de que deseas eliminar el cliente?
              </Typography>
              <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  {clienteToDelete.nombre}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📞 {clienteToDelete.telefono}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📍 {clienteToDelete.direccion}
                </Typography>
              </Box>
              <Alert severity="warning" sx={{ mt: 2 }}>
                Esta acción no se puede deshacer. Se eliminará toda la información del cliente.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleDeleteCancel} disabled={deleting}>
            Cancelar
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            color="error"
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {deleting ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog para Editar Cliente */}
      <Dialog open={editDialog} onClose={handleEditCancel} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EditIcon color="primary" />
          Editar Cliente
        </DialogTitle>
        <DialogContent>
          {clienteToEdit && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Nombre Completo"
                    value={editFormData.nombre}
                    onChange={(e) => handleEditChange('nombre', e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Teléfono"
                    value={editFormData.telefono}
                    onChange={(e) => handleEditChange('telefono', e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Dirección"
                    value={editFormData.direccion}
                    onChange={(e) => handleEditChange('direccion', e.target.value)}
                    multiline
                    rows={2}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Status"
                    value={editFormData.status}
                    onChange={(e) => handleEditChange('status', e.target.value)}
                  >
                    <MenuItem value="activo">Activo</MenuItem>
                    <MenuItem value="moroso">Moroso</MenuItem>
                    <MenuItem value="bloqueado">Bloqueado</MenuItem>
                    <MenuItem value="renovacion">Renovación</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Trabajador Asignado"
                    value={editFormData.trabajadorAsignado}
                    onChange={(e) => handleEditChange('trabajadorAsignado', e.target.value)}
                  >
                    <MenuItem value="">Sin asignar</MenuItem>
                    {trabajadoresOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={handleEditCancel} 
            disabled={updating}
            startIcon={<CancelIcon />}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            disabled={updating || !editFormData.nombre || !editFormData.telefono}
            startIcon={updating ? <CircularProgress size={16} /> : <SaveIcon />}
            sx={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
          >
            {updating ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Botón flotante para agregar */}
      <Fab
        color="primary"
        aria-label="add"
        onClick={() => navigate('/clientes/nuevo')}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        }}
      >
        <AddIcon />
      </Fab>

      {/* Snackbars para mensajes */}
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
};

export default ClientesPage;