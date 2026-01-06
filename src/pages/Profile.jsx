import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Avatar,
    Stack,
    Divider,
    Alert,
    CircularProgress
} from '@mui/material';
import {
    LockResetOutlined,
    BadgeOutlined,
    EmailOutlined,
    AccountCircleOutlined
} from '@mui/icons-material';

const Profile = () => {
    const { user } = useAuth();
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (passwords.new !== passwords.confirm) {
            setMessage({ type: 'error', text: "New passwords don't match" });
            return;
        }

        try {
            setLoading(true);
            // Assuming endpoint exists as per parity map
            await axiosPrivate.patch(`/users/${user._id}/password`, {
                currentPassword: passwords.current,
                newPassword: passwords.new
            });
            setMessage({ type: 'success', text: 'Password updated successfully!' });
            setPasswords({ current: '', new: '', confirm: '' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update password' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box maxWidth="md" sx={{ mx: 'auto' }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 4 }}>My Profile</Typography>

            <Paper sx={{ p: 4, borderRadius: 4, mb: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Avatar
                    src={user?.avatar}
                    sx={{ width: 100, height: 100, bgcolor: 'primary.main', fontSize: '2.5rem', fontWeight: 700 }}
                >
                    {user?.fullName?.charAt(0)}
                </Avatar>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>{user?.fullName}</Typography>
                    <Typography color="text.secondary" sx={{ mb: 1 }}>{user?.email}</Typography>
                    <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                        <Box sx={{ bgcolor: 'rgba(255,255,255,0.05)', px: 1.5, py: 0.5, borderRadius: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccountCircleOutlined sx={{ fontSize: 16 }} />
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>{user?.role?.toUpperCase()}</Typography>
                        </Box>
                        {user?.uid && (
                            <Box sx={{ bgcolor: 'rgba(255,255,255,0.05)', px: 1.5, py: 0.5, borderRadius: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>ID: {user?.uid}</Typography>
                            </Box>
                        )}
                    </Stack>
                </Box>
            </Paper>

            <Paper sx={{ p: 4, borderRadius: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LockResetOutlined />
                    Security Settings
                </Typography>

                {message.text && (
                    <Alert severity={message.type} sx={{ mb: 3, borderRadius: 2 }}>{message.text}</Alert>
                )}

                <form onSubmit={handleChangePassword}>
                    <Stack spacing={3} maxWidth="sm">
                        <TextField
                            label="Current Password"
                            type="password"
                            value={passwords.current}
                            onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                            required
                        />
                        <TextField
                            label="New Password"
                            type="password"
                            value={passwords.new}
                            onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                            required
                            helperText="Must be at least 6 characters"
                        />
                        <TextField
                            label="Confirm New Password"
                            type="password"
                            value={passwords.confirm}
                            onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                            required
                        />
                        <Button
                            variant="contained"
                            type="submit"
                            size="large"
                            disabled={loading || !passwords.current || !passwords.new}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Update Password'}
                        </Button>
                    </Stack>
                </form>
            </Paper>
        </Box>
    );
};

export default Profile;
