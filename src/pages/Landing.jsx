import React from 'react';
import {
    Box,
    Button,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Stack,
    useTheme,
    Avatar
} from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    ShieldOutlined,
    BoltOutlined,
    TimelineOutlined,
    ArrowForwardOutlined,
    AdminPanelSettingsOutlined
} from '@mui/icons-material';

const MotionBox = motion.create(Box);
const MotionTypography = motion.create(Typography);

const Landing = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const { user } = useAuth();

    const handleStart = () => {
        if (user) navigate('/');
        else navigate('/login');
    };

    const features = [
        {
            icon: <BoltOutlined color="primary" sx={{ fontSize: 40 }} />,
            title: "Instant Reporting",
            desc: "Capture and report campus issues in seconds with media evidence."
        },
        {
            icon: <TimelineOutlined color="secondary" sx={{ fontSize: 40 }} />,
            title: "Real-time Tracking",
            desc: "Monitor the resolution status of your reports with live updates."
        },
        {
            icon: <AdminPanelSettingsOutlined color="primary" sx={{ fontSize: 40 }} />,
            title: "Secure Workspace",
            desc: "Role-based access ensures confidentiality and efficient resolution."
        }
    ];

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.default',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Glows */}
            <Box sx={{
                position: 'absolute',
                top: '-10%',
                right: '-5%',
                width: '500px',
                height: '500px',
                bgcolor: 'primary.main',
                filter: 'blur(150px)',
                opacity: 0.1,
                borderRadius: '50%',
                zIndex: 0
            }} />
            <Box sx={{
                position: 'absolute',
                bottom: '-10%',
                left: '-5%',
                width: '400px',
                height: '400px',
                bgcolor: 'secondary.main',
                filter: 'blur(150px)',
                opacity: 0.1,
                borderRadius: '50%',
                zIndex: 0
            }} />

            <Container maxWidth="lg" sx={{ pt: 12, pb: 8, position: 'relative', zIndex: 1 }}>
                <Grid container spacing={4} alignItems="center" justifyContent="center">
                    <Grid size={{ xs: 12, md: 8 }} sx={{ textAlign: 'center' }}>
                        <MotionBox
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <Box sx={{ display: 'inline-flex', mb: 4, transform: 'scale(1.2)' }}>
                                <Avatar sx={{ bgcolor: 'rgba(37, 99, 235, 0.1)', p: 4, width: 80, height: 80 }}>
                                    <ShieldOutlined sx={{ fontSize: 48, color: 'primary.main' }} />
                                </Avatar>
                            </Box>

                            <MotionTypography
                                variant="h1"
                                sx={{
                                    fontSize: { xs: '3.5rem', md: '5rem' },
                                    letterSpacing: '-0.02em',
                                    lineHeight: 1.1,
                                    mb: 3
                                }}
                            >
                                Campus Management <br />
                                <Box component="span" sx={{
                                    background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    Redefined.
                                </Box>
                            </MotionTypography>

                            <Typography variant="h6" sx={{ color: 'text.secondary', mb: 6, fontWeight: 400, px: { md: 10 } }}>
                                Elevate your campus experience with FixUp. A high-fidelity, intelligent platform for institutional issue tracking and resolution.
                            </Typography>

                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mb: 10 }}>
                                <Button
                                    variant="contained"
                                    size="large"
                                    onClick={handleStart}
                                    endIcon={<ArrowForwardOutlined />}
                                    sx={{ py: 2, px: 5, fontSize: '1.1rem' }}
                                >
                                    Enter Workspace
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    onClick={() => navigate('/login')}
                                    sx={{ py: 2, px: 5, fontSize: '1.1rem', borderColor: 'rgba(255,255,255,0.1)' }}
                                >
                                    Member Login
                                </Button>
                            </Stack>
                        </MotionBox>
                    </Grid>

                    <Grid size={12}>
                        <Grid container spacing={4}>
                            {features.map((feature, index) => (
                                <Grid size={{ xs: 12, md: 4 }} key={index}>
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 * index }}
                                    >
                                        <Card sx={{ height: '100%', p: 2 }}>
                                            <CardContent>
                                                <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                                                <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
                                                    {feature.title}
                                                </Typography>
                                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                                    {feature.desc}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default Landing;
