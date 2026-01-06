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
    Alert,
    CircularProgress
} from '@mui/material';
import {
    EmailOutlined,
    ArrowBackOutlined,
    MarkEmailReadOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { axiosPublic } from '../api/axiosConfig';

const MotionPaper = motion.create(Paper);

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axiosPublic.post('/users/forgot-password', { email });
            setSent(true);
            setTimeout(() => navigate('/verify-otp', { state: { email } }), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset link');
        } finally {
            setLoading(false);
        }
    };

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
                            onClick={() => navigate('/login')}
                            sx={{ color: 'text.secondary', mb: 4 }}
                        >
                            Back to Login
                        </Button>
                        <Typography variant="h4" sx={{ mb: 1, fontWeight: 800 }}>
                            {sent ? 'Check your mail' : 'Forgot Password?'}
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                            {sent
                                ? 'We have sent a verification code to your email.'
                                : 'Enter your email address and we\'ll send you instructions to reset your password.'}
                        </Typography>
                    </Box>

                    <MotionPaper
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        sx={{ p: 4, borderRadius: 4 }}
                    >
                        {sent ? (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <MarkEmailReadOutlined color="primary" sx={{ fontSize: 64, mb: 2 }} />
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>Instructions Sent!</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Redirecting to verification page...</Typography>
                            </Box>
                        ) : (
                            <form onSubmit={handleSubmit}>
                                <Stack spacing={3}>
                                    {error && <Alert severity="error" variant="outlined">{error}</Alert>}
                                    <TextField
                                        fullWidth
                                        label="Institutional Email"
                                        placeholder="name@college.edu"
                                        variant="outlined"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <EmailOutlined color="action" />
                                                </InputAdornment>
                                            ),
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
                                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Instructions'}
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

export default ForgotPassword;
