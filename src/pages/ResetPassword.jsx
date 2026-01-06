import React, { useState } from 'react';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Stack,
    InputAdornment,
    IconButton,
    Alert,
    CircularProgress
} from '@mui/material';
import {
    LockOutlined,
    VisibilityOutlined,
    VisibilityOffOutlined,
    CheckCircleOutline
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { axiosPublic } from '../api/axiosConfig';

const MotionPaper = motion.create(Paper);

const ResetPassword = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { email, otp } = location.state || {};

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return setError('Passwords do not match');
        }
        setLoading(true);
        setError('');
        try {
            await axiosPublic.post('/users/reset-password', { email, token: otp, newPassword });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    if (!email || !otp) {
        return <Box sx={{ p: 10, textAlign: 'center' }}><Button onClick={() => navigate('/login')}>Return to Login</Button></Box>;
    }

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at top right, #1e293b, #0a192f)',
            p: 2
        }}>
            <Container maxWidth="xs">
                <Stack spacing={3}>
                    <Box sx={{ textAlign: 'center', mb: 2 }}>
                        <Typography variant="h4" sx={{ mb: 1, fontWeight: 800 }}>
                            {success ? 'All Set!' : 'Reset Password'}
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                            {success
                                ? 'Your password has been reset successfully.'
                                : 'Almost there! Set a strong password to secure your account.'}
                        </Typography>
                    </Box>

                    <MotionPaper
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        sx={{ p: 4, borderRadius: 4 }}
                    >
                        {success ? (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <CheckCircleOutline color="success" sx={{ fontSize: 64, mb: 2 }} />
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>Success!</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Redirecting to login...</Typography>
                            </Box>
                        ) : (
                            <form onSubmit={handleSubmit}>
                                <Stack spacing={3}>
                                    {error && <Alert severity="error" variant="outlined">{error}</Alert>}
                                    <TextField
                                        fullWidth
                                        label="New Password"
                                        type={showPassword ? 'text' : 'password'}
                                        variant="outlined"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <LockOutlined color="action" />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton onClick={() => setShowPassword(!showPassword)}>
                                                        {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                                                    </IconButton>
                                                </InputAdornment>
                                            )
                                        }}
                                        required
                                    />
                                    <TextField
                                        fullWidth
                                        label="Confirm Password"
                                        type={showPassword ? 'text' : 'password'}
                                        variant="outlined"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        type="submit"
                                        disabled={loading}
                                        sx={{ py: 1.8 }}
                                    >
                                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Update Password'}
                                    </Button>
                                </Stack>
                            </form>
                        )}
                    </MotionPaper>
                </Stack>
            </Container>
        </Box>
    );
};

export default ResetPassword;
