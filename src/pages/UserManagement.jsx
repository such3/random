import React, { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Typography,
    Button,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    InputAdornment,
    Avatar,
    Chip,
    IconButton,
    Stack,
    LinearProgress,
    Tooltip,
    useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    CircularProgress
} from '@mui/material';
import {
    SearchOutlined,
    PersonAddOutlined,
    EditOutlined,
    DeleteOutline,
    VerifiedUserOutlined,
    BadgeOutlined,
    AdminPanelSettingsOutlined,
    FileUploadOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const MotionTableRow = motion.create(TableRow);

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [openModal, setOpenModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [newUser, setNewUser] = useState({ fullName: '', email: '', role: 'student', uid: '', deptUnder: '' });
    const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, processing: false });
    const theme = useTheme();

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await axiosPrivate.get('/users/admin/all');
            setUsers(res.data.data.users || res.data.data || []);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleProvision = async () => {
        try {
            setSubmitting(true);
            await axiosPrivate.post('/users', newUser);
            setOpenModal(false);
            setNewUser({ fullName: '', email: '', role: 'student', uid: '', deptUnder: '' });
            fetchUsers();
        } catch (error) {
            console.error("Provisioning failed", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Are you sure you want to revoke access?")) return;
        try {
            await axiosPrivate.delete(`/users/${userId}`);
            fetchUsers();
        } catch (error) {
            console.error("Revocation failed", error);
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            const text = event.target.result;
            const rows = text.split('\n').slice(1); // Skip header
            const validRows = rows.filter(row => row.trim());

            setBatchProgress({ current: 0, total: validRows.length, processing: true });

            for (let i = 0; i < validRows.length; i++) {
                const [fullName, email, uid, role, deptUnder] = validRows[i].split(',').map(s => s?.trim());
                if (!fullName || !email) continue;

                try {
                    await axiosPrivate.post('/users', { fullName, email, uid, role: role || 'student', deptUnder });
                } catch (err) {
                    console.error(`Failed to provision ${fullName}`, err);
                }
                setBatchProgress(prev => ({ ...prev, current: i + 1 }));
            }

            setBatchProgress({ current: 0, total: 0, processing: false });
            fetchUsers();
            alert("Batch provisioning complete!");
        };
        reader.readAsText(file);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = Array.isArray(users) ? users.filter(u =>
        u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    ) : [];

    const getRoleConfig = (role) => {
        switch (role?.toLowerCase()) {
            case 'admin':
                return { label: 'Admin', color: 'error', icon: <AdminPanelSettingsOutlined sx={{ fontSize: 14 }} /> };
            case 'staff':
                return { label: 'Staff', color: 'primary', icon: <BadgeOutlined sx={{ fontSize: 14 }} /> };
            case 'depthead':
                return { label: 'Dept Head', color: 'success', icon: <VerifiedUserOutlined sx={{ fontSize: 14 }} /> };
            default:
                return { label: 'Student', color: 'default', icon: null };
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                        User Management
                    </Typography>
                    <Typography color="text.secondary">
                        Comprehensive control over institutional roles and access permissions.
                    </Typography>
                </Box>
                <Stack direction="row" spacing={2}>
                    <Button
                        variant="outlined"
                        component="label"
                        startIcon={<FileUploadOutlined />}
                        disabled={batchProgress.processing}
                    >
                        {batchProgress.processing ? `Importing (${batchProgress.current}/${batchProgress.total})` : 'Batch Import'}
                        <input hidden type="file" accept=".csv" onChange={handleFileUpload} />
                    </Button>
                    <Button variant="contained" startIcon={<PersonAddOutlined />} onClick={() => setOpenModal(true)}>
                        Provision User
                    </Button>
                </Stack>
            </Box>

            {batchProgress.processing && (
                <Box sx={{ mb: 4 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, mb: 1, display: 'block' }}>
                        PROCESSING BATCH ({batchProgress.current}/{batchProgress.total})
                    </Typography>
                    <LinearProgress variant="determinate" value={(batchProgress.current / batchProgress.total) * 100} sx={{ height: 10, borderRadius: 5 }} />
                </Box>
            )}

            <Paper sx={{ mb: 4, p: 1, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <TextField
                    fullWidth
                    placeholder="Identify user by name or institutional email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    variant="standard"
                    InputProps={{
                        disableUnderline: true,
                        startAdornment: (
                            <InputAdornment position="start" sx={{ ml: 2 }}>
                                <SearchOutlined color="action" />
                            </InputAdornment>
                        ),
                        sx: { py: 1.5, px: 1, fontSize: '0.95rem' }
                    }}
                />
            </Paper>

            <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden' }}>
                {loading && <LinearProgress />}
                <Table>
                    <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>IDENTITY</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>ROLE</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>DEPARTMENT</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>ONBOARDED</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: 'text.secondary' }}>ACTIONS</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredUsers.map((u, index) => {
                            const role = getRoleConfig(u.role);
                            return (
                                <MotionTableRow
                                    key={u._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: index * 0.03 }}
                                    sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.01)' } }}
                                >
                                    <TableCell>
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Avatar sx={{ bgcolor: 'primary.dark', color: 'primary.light', fontWeight: 800 }}>
                                                {u.fullName?.charAt(0)}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>{u.fullName}</Typography>
                                                <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={role.label}
                                            color={role.color}
                                            size="small"
                                            icon={role.icon}
                                            variant="outlined"
                                            sx={{ fontWeight: 700, fontSize: '0.65rem' }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {u.department || u.deptUnder || 'N/A'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption" color="text.muted">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                                            <Tooltip title="Edit Profile">
                                                <IconButton size="small" sx={{ color: 'text.secondary' }}>
                                                    <EditOutlined fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Revoke Access">
                                                <IconButton
                                                    size="small"
                                                    sx={{ color: 'error.main' }}
                                                    onClick={() => handleDelete(u._id)}
                                                >
                                                    <DeleteOutline fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </MotionTableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Provisioning Modal */}
            <Dialog
                open={openModal}
                onClose={() => !submitting && setOpenModal(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ sx: { borderRadius: 4, bgcolor: 'background.paper' } }}
            >
                <DialogTitle sx={{ fontWeight: 800, pt: 4, px: 4 }}>Provision New Identity</DialogTitle>
                <DialogContent sx={{ px: 4, pb: 4 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                        Establish institutional credentials for students, staff, or department heads.
                    </Typography>

                    <Stack spacing={3}>
                        <TextField
                            fullWidth
                            label="Full Name"
                            value={newUser.fullName}
                            onChange={(e) => setNewUser(prev => ({ ...prev, fullName: e.target.value }))}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Institutional Email"
                            type="email"
                            value={newUser.email}
                            onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                            required
                        />
                        <TextField
                            fullWidth
                            label="University ID (UID)"
                            value={newUser.uid}
                            onChange={(e) => setNewUser(prev => ({ ...prev, uid: e.target.value }))}
                            required
                        />
                        <TextField
                            fullWidth
                            select
                            label="System Role"
                            value={newUser.role}
                            onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
                        >
                            <MenuItem value="student">Student</MenuItem>
                            <MenuItem value="staff">Staff / Worker</MenuItem>
                            <MenuItem value="dept">Department Head</MenuItem>
                            <MenuItem value="admin">Administrator</MenuItem>
                        </TextField>

                        {(newUser.role === 'dept' || newUser.role === 'staff') && (
                            <TextField
                                fullWidth
                                label="Responsible Department"
                                value={newUser.deptUnder}
                                onChange={(e) => setNewUser(prev => ({ ...prev, deptUnder: e.target.value }))}
                                placeholder="e.g. Electrical, Plumbing, IT"
                            />
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 4, pt: 0 }}>
                    <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={handleProvision}
                        disabled={submitting || !newUser.fullName || !newUser.email || !newUser.uid}
                        sx={{ py: 2 }}
                    >
                        {submitting ? <CircularProgress size={24} color="inherit" /> : 'Confirm Provisioning'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default UserManagement;
