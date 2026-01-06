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
    CircularProgress,
    Link as MuiLink
} from '@mui/material';
import {
    EmailOutlined,
    LockOutlined,
    VisibilityOutlined,
    VisibilityOffOutlined,
    LoginOutlined,
    ArrowBackOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MotionPaper = motion.create(Paper);

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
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
                            onClick={() => navigate('/welcome')}
                            sx={{ color: 'text.secondary', mb: 4 }}
                        >
                            Back to Landing
                        </Button>
                        <Typography variant="h3" sx={{ mb: 1, fontWeight: 800 }}>
                            Welcome back
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                            Sign in to manage your campus issues
                        </Typography>
                    </Box>

                    <MotionPaper
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        sx={{ p: 4, borderRadius: 4 }}
                    >
                        <form onSubmit={handleSubmit}>
                            <Stack spacing={3}>
                                {error && (
                                    <Alert severity="error" variant="outlined" sx={{ borderRadius: 2 }}>
                                        {error}
                                    </Alert>
                                )}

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

                                <TextField
                                    fullWidth
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    variant="outlined"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LockOutlined color="action" />
                                            </InputAdornment>
                                        ),
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                >
                                                    {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                    required
                                />

                                <Button
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    type="submit"
                                    disabled={loading}
                                    endIcon={loading ? null : <LoginOutlined />}
                                    sx={{ py: 1.8, fontSize: '1rem' }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                                </Button>

                                <Box sx={{ textAlign: 'center', pt: 2 }}>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Forgot your password?{' '}
                                        <MuiLink
                                            component="button"
                                            type="button"
                                            onClick={() => navigate('/forgot-password')}
                                            sx={{
                                                fontWeight: 600,
                                                color: 'primary.main',
                                                textDecoration: 'none',
                                                '&:hover': { textDecoration: 'underline' }
                                            }}
                                        >
                                            Reset it
                                        </MuiLink>
                                    </Typography>
                                </Box>
                            </Stack>
                        </form>
                    </MotionPaper>
                </Stack>
            </Container>
        </Box>
    );
};

export default Login;
