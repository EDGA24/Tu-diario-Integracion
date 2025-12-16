import React, { useState, useEffect } from 'react';
import { 
  Typography,   Box,  Fab,   Table,   TableBody,   TableCell,  TableContainer, TableHead, 
  TableRow,  Chip,  IconButton,  CircularProgress,  Alert,  Badge,  Dialog,  DialogTitle,  DialogContent,
  DialogActions,
  Button,
  Snackbar,
  TextField,
  Grid,
  MenuItem,
  Tooltip
} from '@mui/material';
import { 
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon,
  People as PeopleIcon,
  LocationOn as LocationIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Work as WorkIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../organisms/DashboardLayout';
import Card from '../atoms/Card';
import { trabajadorService } from '../../api/trabajadorService';

const TrabajadoresPage = () => {
  const [trabajadores, setTrabajadores] = useState([]);
  const [trabajadoresFiltrados, setTrabajadoresFiltrados] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('todos'); // 'todos', 'activos', 'inactivos'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Estados para eliminación
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [trabajadorToDelete, setTrabajadorToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
 
  const [permanentDeleteDialog, setPermanentDeleteDialog] = useState(false);
  const [trabajadorToPermanentDelete, setTrabajadorToPermanentDelete] = useState(null);
  const [permanentDeleting, setPermanentDeleting] = useState(false);
  
  // Estados para edición
  const [editDialog, setEditDialog] = useState(false);
  const [trabajadorToEdit, setTrabajadorToEdit] = useState(null);
  const [editFormData, setEditFormData] = useState({
    nombreCompleto: '',
    telefono: '',
    direccion: '',
    zonaAsignada: '',
    activo: 'true'
  });
  const [validationErrors, setValidationErrors] = useState({
    telefono: ''
  });
  const [updating, setUpdating] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrabajadores();
  }, []);

  useEffect(() => {
    aplicarFiltro();
  }, [trabajadores, filtroEstado]);

  const aplicarFiltro = () => {
    let trabajadoresFiltrados = trabajadores;
    
    switch (filtroEstado) {
      case 'activos':
        trabajadoresFiltrados = trabajadores.filter(t => t.activo !== false);
        break;
      case 'inactivos':
        trabajadoresFiltrados = trabajadores.filter(t => t.activo === false);
        break;
      default: // 'todos'
        trabajadoresFiltrados = trabajadores;
    }
    
    setTrabajadoresFiltrados(trabajadoresFiltrados);
  };

  const fetchTrabajadores = async () => {
    try {
      setLoading(true);
      const data = await trabajadorService.getTrabajadores();
      setTrabajadores(data);
    } catch (error) {
      console.error('Error fetching trabajadores:', error);
      setError('Error al cargar la lista de trabajadores');
    } finally {
      setLoading(false);
    }
  };

  // Validación de teléfono
  const validatePhone = (value) => {
    const numbersOnly = value.replace(/\D/g, '');
    const limitedNumbers = numbersOnly.slice(0, 10);
    return limitedNumbers;
  };

  const isPhoneValid = (phone) => {
    return phone.length === 10;
  };

  // Funciones para eliminación
  const handleDeleteClick = (trabajador) => {
    setTrabajadorToDelete(trabajador);
    setDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!trabajadorToDelete) return;

    setDeleting(true);
    try {
      const resultado = await trabajadorService.deleteTrabajador(trabajadorToDelete._id);
      
      setTrabajadores(trabajadores.map(t => 
        t._id === trabajadorToDelete._id 
          ? { ...t, activo: false, clientesAsignados: 0 }
          : t
      ));
      
      let mensaje = `Trabajador "${trabajadorToDelete.nombreCompleto}" desactivado correctamente`;
      
      if (resultado.clientesDesasignados > 0) {
        mensaje += `. Se desasignó de ${resultado.clientesDesasignados} cliente(s)`;
      }
      
      setSuccess(mensaje);
      setDeleteDialog(false);
      setTrabajadorToDelete(null);
    } catch (error) {
      console.error('Error al desactivar trabajador:', error);
      setError(error.message || 'Error al desactivar el trabajador');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog(false);
    setTrabajadorToDelete(null);
  };

  // ✅ NUEVAS FUNCIONES: Para eliminación permanente
  const handlePermanentDeleteClick = (trabajador) => {
    setTrabajadorToPermanentDelete(trabajador);
    setPermanentDeleteDialog(true);
  };

  const handlePermanentDeleteConfirm = async () => {
    if (!trabajadorToPermanentDelete) return;

    setPermanentDeleting(true);
    try {
      const resultado = await trabajadorService.permanentDeleteTrabajador(trabajadorToPermanentDelete._id);
      
      // ✅ ELIMINAR completamente de la lista local
      setTrabajadores(trabajadores.filter(t => t._id !== trabajadorToPermanentDelete._id));
      
      // Mensaje de éxito con detalles
      let mensaje = `Trabajador "${trabajadorToPermanentDelete.nombreCompleto}" eliminado permanentemente`;
      
      if (resultado.clientesDesasignados > 0) {
        mensaje += `. Se desasignó de ${resultado.clientesDesasignados} cliente(s)`;
      }
      
      setSuccess(mensaje);
      setPermanentDeleteDialog(false);
      setTrabajadorToPermanentDelete(null);
    } catch (error) {
      console.error('Error al eliminar trabajador permanentemente:', error);
      setError(error.message || 'Error al eliminar el trabajador permanentemente');
    } finally {
      setPermanentDeleting(false);
    }
  };

  const handlePermanentDeleteCancel = () => {
    setPermanentDeleteDialog(false);
    setTrabajadorToPermanentDelete(null);
  };

  // Funciones para edición
  const handleEditClick = (trabajador) => {
    setTrabajadorToEdit(trabajador);
    setEditFormData({
      nombreCompleto: trabajador.nombreCompleto,
      telefono: trabajador.telefono,
      direccion: trabajador.direccion,
      zonaAsignada: trabajador.zonaAsignada || '',
      activo: trabajador.activo !== false ? 'true' : 'false' // ✅ CAMBIADO: Convertir a string
    });
    setValidationErrors({ telefono: '' });
    setEditDialog(true);
  };

  const handleEditChange = (field, value) => {
    // Validación especial para teléfono
    if (field === 'telefono') {
      value = validatePhone(value);
      
      setValidationErrors(prev => ({
        ...prev,
        telefono: value.length > 0 && value.length < 10 ? 
          `Teléfono debe tener 10 dígitos (tiene ${value.length})` : ''
      }));
    }

    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEditSubmit = async () => {
    if (!trabajadorToEdit) return;

    // Validar teléfono antes de enviar
    if (!isPhoneValid(editFormData.telefono)) {
      setValidationErrors({
        telefono: 'El teléfono debe tener exactamente 10 dígitos'
      });
      return;
    }

    setUpdating(true);
    try {
      // ✅ CAMBIADO: Convertir el string de vuelta a boolean
      const dataToSend = {
        ...editFormData,
        activo: editFormData.activo === 'true'
      };
      
      const trabajadorActualizado = await trabajadorService.updateTrabajador(
        trabajadorToEdit._id, 
        dataToSend
      );
      
      setTrabajadores(trabajadores.map(t => 
        t._id === trabajadorToEdit._id ? {
          ...trabajadorActualizado,
          clientesAsignados: t.clientesAsignados
        } : t
      ));
      
      let mensaje = `Trabajador "${trabajadorActualizado.nombreCompleto}" actualizado correctamente`;
      
      if (trabajadorToEdit.activo !== dataToSend.activo) {
        mensaje += dataToSend.activo 
          ? ' y reactivado' 
          : ' y desactivado';
      }
      
      setSuccess(mensaje);
      setEditDialog(false);
      setTrabajadorToEdit(null);
    } catch (error) {
      console.error('Error al actualizar trabajador:', error);
      setError(error.message || 'Error al actualizar el trabajador');
    } finally {
      setUpdating(false);
    }
  };

  const handleEditCancel = () => {
    setEditDialog(false);
    setTrabajadorToEdit(null);
    setValidationErrors({ telefono: '' });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  const handleCloseSnackbar = () => {
    setSuccess('');
    setError('');
  };

  const isEditFormValid = () => {
    return editFormData.nombreCompleto && 
           editFormData.telefono && 
           editFormData.direccion &&
           isPhoneValid(editFormData.telefono) &&
           !validationErrors.telefono;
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

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e3c72' }}>
        Trabajadores {trabajadoresFiltrados.length}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant={filtroEstado === 'todos' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => setFiltroEstado('todos')}
            sx={{ minWidth: 'auto' }}
          >
            Todos ({trabajadores.length})
          </Button>
          <Button
            variant={filtroEstado === 'activos' ? 'contained' : 'outlined'}
            size="small"
            color="success"
            onClick={() => setFiltroEstado('activos')}
            sx={{ minWidth: 'auto' }}
          >
            Activos ({trabajadores.filter(t => t.activo !== false).length})
          </Button>
          <Button
            variant={filtroEstado === 'inactivos' ? 'contained' : 'outlined'}
            size="small"
            color="error"
            onClick={() => setFiltroEstado('inactivos')}
            sx={{ minWidth: 'auto' }}
          >
            Inactivos ({trabajadores.filter(t => t.activo === false).length})
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        {trabajadoresFiltrados.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <WorkIcon sx={{ fontSize: 64, mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 2 }}>
              {filtroEstado === 'todos' 
                ? 'No hay trabajadores registrados'
                : filtroEstado === 'activos'
                ? 'No hay trabajadores activos'
                : 'No hay trabajadores inactivos'
              }
            </Typography>
            <Typography>
              {filtroEstado === 'todos' 
                ? 'Haz clic en el botón "+" para registrar el primer trabajador'
                : 'Cambia el filtro para ver otros trabajadores'
              }
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nombre</strong></TableCell>
                  <TableCell><strong>Teléfono</strong></TableCell>
                  <TableCell><strong>Zona</strong></TableCell>
                  <TableCell><strong>Clientes</strong></TableCell>
                  <TableCell><strong>Dirección</strong></TableCell>
                  <TableCell><strong>Estado</strong></TableCell>
                  <TableCell><strong>Registro</strong></TableCell>
                  <TableCell><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {trabajadoresFiltrados.map((trabajador) => (
                  <TableRow 
                    key={trabajador._id} 
                    hover
                    sx={{
                      opacity: trabajador.activo === false ? 0.6 : 1,
                      backgroundColor: trabajador.activo === false ? '#f5f5f5' : 'inherit'
                    }}
                  >
                    <TableCell>
                      {/* ✅ CORREGIDO: Usar Box en lugar de Typography para evitar el error <p><div> */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography 
                          variant="body2" 
                          fontWeight={500}
                          component="span" // ✅ AÑADIDO: Usar span en lugar de p
                          sx={{ 
                            color: trabajador.activo === false ? 'text.secondary' : 'text.primary'
                          }}
                        >
                          {trabajador.nombreCompleto}
                        </Typography>
                        {/* ✅ CORREGIDO: Ahora el Chip está fuera del Typography */}
                        {trabajador.activo === false && (
                          <Chip 
                            size="small" 
                            label="INACTIVO" 
                            color="error" 
                            sx={{ fontSize: '0.7rem', height: 18 }} 
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PhoneIcon fontSize="small" color="action" />
                        {trabajador.telefono}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationIcon fontSize="small" color="action" />
                        <Typography variant="body2">
                          {trabajador.zonaAsignada || 'Sin asignar'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        badgeContent={trabajador.clientesAsignados || 0} 
                        color="primary"
                        showZero
                      >
                        <PeopleIcon color="action" />
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {trabajador.direccion}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={trabajador.activo !== false ? 'Activo' : 'Inactivo'} 
                        color={trabajador.activo !== false ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(trabajador.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Editar trabajador">
                          <IconButton 
                            size="small" 
                            color="primary"
                            onClick={() => handleEditClick(trabajador)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        
                        {/* ✅ MEJORADO: Mostrar diferentes opciones según el estado */}
                        {trabajador.activo !== false ? (
                          // Trabajador activo: mostrar desactivar
                          <Tooltip title="Desactivar trabajador">
                            <IconButton 
                              size="small" 
                              color="warning"
                              onClick={() => handleDeleteClick(trabajador)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          // Trabajador inactivo: mostrar eliminar permanentemente
                          <Tooltip title="Eliminar permanentemente">
                            <IconButton 
                              size="small" 
                              color="error"
                              onClick={() => handlePermanentDeleteClick(trabajador)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Dialog de Confirmación para Desactivar */}
      <Dialog open={deleteDialog} onClose={handleDeleteCancel} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DeleteIcon color="error" />
          Confirmar Desactivación
        </DialogTitle>
        <DialogContent>
          {trabajadorToDelete && (
            <Box>
              <Typography variant="body1" gutterBottom>
                ¿Estás seguro de que deseas desactivar este trabajador?
              </Typography>
              
              <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  {trabajadorToDelete.nombreCompleto}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📞 {trabajadorToDelete.telefono}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📍 {trabajadorToDelete.direccion}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  🏢 Zona: {trabajadorToDelete.zonaAsignada || 'Sin asignar'}
                </Typography>
              </Box>

              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  💡 <strong>Nota:</strong> El trabajador será desactivado pero no eliminado. 
                  {trabajadorToDelete.clientesAsignados > 0 && (
                    <>
                      <br />
                      🔄 Se desasignará automáticamente de {trabajadorToDelete.clientesAsignados} cliente(s).
                    </>
                  )}
                  <br />
                  ✅ Podrás reactivarlo más tarde editando su información.
                </Typography>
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
            {deleting ? 'Desactivando...' : 'Desactivar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ✅ NUEVO: Dialog de Confirmación para Eliminación Permanente */}
      <Dialog open={permanentDeleteDialog} onClose={handlePermanentDeleteCancel} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DeleteIcon color="error" />
          ⚠️ Confirmación de Eliminación Permanente
        </DialogTitle>
        <DialogContent>
          {trabajadorToPermanentDelete && (
            <Box>
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="body1" fontWeight="bold" gutterBottom>
                  🚨 ATENCIÓN: Esta acción NO se puede deshacer
                </Typography>
                <Typography variant="body2">
                  El trabajador será eliminado permanentemente de la base de datos.
                </Typography>
              </Alert>

              <Typography variant="body1" gutterBottom>
                ¿Estás seguro de que deseas eliminar permanentemente este trabajador?
              </Typography>
              
              <Box sx={{ mt: 2, p: 2, bgcolor: '#fafafa', borderRadius: 1, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" color="error" gutterBottom>
                  {trabajadorToPermanentDelete.nombreCompleto}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📞 {trabajadorToPermanentDelete.telefono}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📍 {trabajadorToPermanentDelete.direccion}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  🏢 Zona: {trabajadorToPermanentDelete.zonaAsignada || 'Sin asignar'}
                </Typography>
              </Box>

              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  💡 <strong>Que va a pasar:</strong>
                  <br />
                  🗑️ El trabajador será eliminado permanentemente de la base de datos
                  {trabajadorToPermanentDelete.clientesAsignados > 0 && (
                    <>
                      <br />
                      🔄 Se desasignará automáticamente de {trabajadorToPermanentDelete.clientesAsignados} cliente(s)
                    </>
                  )}
                  <br />
                  ❌ Esta acción NO se puede revertir
                </Typography>
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handlePermanentDeleteCancel} disabled={permanentDeleting}>
            Cancelar
          </Button>
          <Button
            onClick={handlePermanentDeleteConfirm}
            variant="contained"
            color="error"
            disabled={permanentDeleting}
            startIcon={permanentDeleting ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {permanentDeleting ? 'Eliminando...' : 'Eliminar Permanentemente'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog para Editar Trabajador */}
      <Dialog open={editDialog} onClose={handleEditCancel} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EditIcon color="primary" />
          Editar Trabajador
        </DialogTitle>
        <DialogContent>
          {trabajadorToEdit && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Nombre Completo"
                    value={editFormData.nombreCompleto}
                    onChange={(e) => handleEditChange('nombreCompleto', e.target.value)}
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
                    inputProps={{
                      maxLength: 10,
                      pattern: '[0-9]*',
                      inputMode: 'numeric'
                    }}
                    helperText={
                      validationErrors.telefono || 
                      `${editFormData.telefono.length}/10 dígitos`
                    }
                    error={!!validationErrors.telefono}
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
                    label="Zona Asignada"
                    value={editFormData.zonaAsignada}
                    onChange={(e) => handleEditChange('zonaAsignada', e.target.value)}
                    placeholder="Ej: Centro, Norte, Sur..."
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  {/* ✅ CORREGIDO: Usar valores string en lugar de boolean */}
                  <TextField
                    fullWidth
                    select
                    label="Estado"
                    value={editFormData.activo}
                    onChange={(e) => handleEditChange('activo', e.target.value)}
                  >
                    <MenuItem value="true">Activo</MenuItem>
                    <MenuItem value="false">Inactivo</MenuItem>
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
            disabled={updating || !isEditFormValid()}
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
        onClick={() => navigate('/trabajadores/nuevo')}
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

export default TrabajadoresPage;