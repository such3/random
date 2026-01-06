import React, { useState } from 'react';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Stack,
    Alert,
    CircularProgress
} from '@mui/material';
import {
    ArrowBackOutlined,
    VpnKeyOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { axiosPublic } from '../api/axiosConfig';

const MotionPaper = motion.create(Paper);

const VerifyOtp = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email || '';

    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axiosPublic.post('/users/verify-otp', { email, otp });
            navigate('/reset-password', { state: { email, otp } });
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    if (!email) {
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
                        <Button
                            startIcon={<ArrowBackOutlined />}
                            onClick={() => navigate('/forgot-password')}
                            sx={{ color: 'text.secondary', mb: 4 }}
                        >
                            Change Email
                        </Button>
                        <Typography variant="h4" sx={{ mb: 1, fontWeight: 800 }}>
                            Verify OTP
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                            We've sent a code to <br /> <strong>{email}</strong>
                        </Typography>
                    </Box>

                    <MotionPaper
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        sx={{ p: 4, borderRadius: 4 }}
                    >
                        <form onSubmit={handleSubmit}>
                            <Stack spacing={3}>
                                {error && <Alert severity="error" variant="outlined">{error}</Alert>}
                                <TextField
                                    fullWidth
                                    label="6-Digit OTP"
                                    placeholder="000000"
                                    variant="outlined"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    autoFocus
                                    inputProps={{
                                        maxLength: 6,
                                        style: { textAlign: 'center', letterSpacing: '1rem', fontSize: '1.5rem', fontWeight: 800 }
                                    }}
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
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify & Continue'}
                                </Button>
                                <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
                                    Didn't receive code? <Button size="small" sx={{ fontWeight: 700 }}>Resend</Button>
                                </Typography>
                            </Stack>
                        </form>
                    </MotionPaper>
                </Stack>
            </Container>
        </Box>
    );
};

export default VerifyOtp;
