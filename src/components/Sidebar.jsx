import React from 'react';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    IconButton,
    Divider,
    useTheme,
    Tooltip
} from '@mui/material';
import {
    DashboardOutlined,
    CampaignOutlined,
    EmojiEventsOutlined,
    PeopleAltOutlined,
    ReportProblemOutlined,
    FeedbackOutlined,
    LogoutOutlined,
    WorkOutline,
    ChevronLeftOutlined,
    SettingsOutlined,
    MenuOutlined,
    ShieldOutlined,
    NotificationsActiveOutlined,
    Circle
} from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 280;

const Sidebar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const theme = useTheme();
    const [open, setOpen] = React.useState(true);
    const [notifOpen, setNotifOpen] = React.useState(false);

    // Mock Notifications (In a real app, fetch from backend)
    const notifications = [
        { id: 1, title: 'New Issue Reported', desc: 'Water leakage in Block B', time: '2m ago', unread: true },
        { id: 2, title: 'Status Updated', desc: 'Light fix in Lab 3 is now In Progress', time: '1h ago', unread: false },
    ];

    const menuItems = [
        { icon: <CampaignOutlined />, label: 'Feed', path: '/', roles: ['student', 'resident', 'staff', 'admin', 'deptHead'] },
        { icon: <DashboardOutlined />, label: 'Dashboard', path: user?.role === 'admin' ? '/admin' : '/dashboard', roles: ['admin', 'deptHead'] },
        { icon: <WorkOutline />, label: 'Workplace', path: '/dashboard', roles: ['staff'] },
        { icon: <EmojiEventsOutlined />, label: 'Leaderboard', path: '/leaderboard', roles: ['student', 'resident', 'staff', 'admin', 'deptHead'] },
        { icon: <PeopleAltOutlined />, label: 'Users', path: '/admin/users', roles: ['admin'] },
        { icon: <ReportProblemOutlined />, label: 'Issues', path: '/admin/issues', roles: ['admin'] },
        { icon: <FeedbackOutlined />, label: 'Feedback', path: '/admin/feedback', roles: ['admin'] },
        { icon: <SettingsOutlined />, label: 'Settings', path: '/profile', roles: ['student', 'resident', 'staff', 'admin', 'deptHead'] },
    ];

    const filteredItems = menuItems.filter(item => item.roles.includes(user?.role));

    const toggleDrawer = () => {
        setOpen(!open);
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: open ? drawerWidth : 80,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: open ? drawerWidth : 80,
                    boxSizing: 'border-box',
                    bgcolor: 'background.paper',
                    borderRight: '1px solid rgba(255, 255, 255, 0.05)',
                    transition: theme.transitions.create('width', {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.enteringScreen,
                    }),
                    overflowX: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                },
            }}
        >
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: open ? 'space-between' : 'center', minHeight: 80 }}>
                {open && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ShieldOutlined color="primary" sx={{ fontSize: 32 }} />
                        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            FixUp
                        </Typography>
                    </Box>
                )}
                <IconButton onClick={toggleDrawer}>
                    {open ? <ChevronLeftOutlined /> : <MenuOutlined />}
                </IconButton>
            </Box>

            <Divider sx={{ opacity: 0.1 }} />

            <List sx={{ px: 1, py: 2, flex: 1 }}>
                {filteredItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Tooltip key={item.path} title={!open ? item.label : ""} placement="right">
                            <ListItem disablePadding sx={{ display: 'block', mb: 0.5 }}>
                                <ListItemButton
                                    component={Link}
                                    to={item.path}
                                    sx={{
                                        minHeight: 48,
                                        justifyContent: open ? 'initial' : 'center',
                                        px: 2.5,
                                        borderRadius: 2,
                                        bgcolor: isActive ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                                        color: isActive ? 'primary.main' : 'text.secondary',
                                        '&:hover': {
                                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                                            color: 'text.primary'
                                        }
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: 0,
                                            mr: open ? 3 : 'auto',
                                            justifyContent: 'center',
                                            color: isActive ? 'primary.main' : 'inherit'
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>
                                    {open && (
                                        <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: isActive ? 600 : 500 }} />
                                    )}
                                </ListItemButton>
                            </ListItem>
                        </Tooltip>
                    );
                })}
            </List>

            <Divider sx={{ opacity: 0.1 }} />

            <Box sx={{ p: 2 }}>
                <ListItemButton
                    onClick={() => setNotifOpen(true)}
                    sx={{
                        minHeight: 48,
                        justifyContent: open ? 'initial' : 'center',
                        px: 2.5,
                        borderRadius: 2,
                        mb: 1,
                        color: 'text.secondary',
                        '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                        }
                    }}
                >
                    <ListItemIcon
                        sx={{
                            minWidth: 0,
                            mr: open ? 3 : 'auto',
                            justifyContent: 'center',
                            color: 'inherit'
                        }}
                    >
                        <Box sx={{ position: 'relative' }}>
                            <NotificationsActiveOutlined />
                            {notifications.some(n => n.unread) && (
                                <Circle sx={{ position: 'absolute', top: -2, right: -2, fontSize: 10, color: 'error.main' }} />
                            )}
                        </Box>
                    </ListItemIcon>
                    {open && (
                        <ListItemText primary="Notifications" primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: 600 }} />
                    )}
                </ListItemButton>

                <ListItemButton
                    onClick={logout}
                    sx={{
                        minHeight: 48,
                        justifyContent: open ? 'initial' : 'center',
                        px: 2.5,
                        borderRadius: 2,
                        color: 'error.main',
                        '&:hover': {
                            bgcolor: 'rgba(239, 68, 68, 0.1)',
                        }
                    }}
                >
                    <ListItemIcon
                        sx={{
                            minWidth: 0,
                            mr: open ? 3 : 'auto',
                            justifyContent: 'center',
                            color: 'inherit'
                        }}
                    >
                        <LogoutOutlined />
                    </ListItemIcon>
                    {open && (
                        <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: 600 }} />
                    )}
                </ListItemButton>
            </Box>

            {/* Notification Drawer */}
            <Drawer
                anchor="right"
                open={notifOpen}
                onClose={() => setNotifOpen(false)}
                PaperProps={{
                    sx: { width: 320, bgcolor: 'background.paper', p: 3 }
                }}
            >
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Activity Center</Typography>
                <List>
                    {notifications.map((n) => (
                        <ListItem key={n.id} disablePadding sx={{ mb: 2 }}>
                            <Box sx={{
                                p: 2,
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: n.unread ? 'primary.main' : 'rgba(255,255,255,0.05)',
                                bgcolor: n.unread ? 'rgba(37, 99, 235, 0.05)' : 'transparent',
                                width: '100%'
                            }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>{n.title}</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{n.desc}</Typography>
                                <Typography variant="caption" color="text.secondary">{n.time}</Typography>
                            </Box>
                        </ListItem>
                    ))}
                </List>
            </Drawer>
        </Drawer>
    );
};

export default Sidebar;
