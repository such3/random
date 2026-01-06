import React, { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Stack,
    Chip,
    IconButton,
    LinearProgress,
    Paper,
    Divider,
    useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress
} from '@mui/material';
import {
    RefreshOutlined,
    AssignmentIndOutlined,
    PlayArrowOutlined,
    CheckCircleOutlined,
    WorkOutline,
    FiberManualRecord,
    CloudUploadOutlined,
    CloseOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const MotionCard = motion.create(Card);

const StaffDashboard = () => {
    const { user } = useAuth();
    const theme = useTheme();
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [resolveModal, setResolveModal] = useState({ open: false, issueId: null });
    const [resolving, setResolving] = useState(false);
    const [resolutionData, setResolutionData] = useState({ remarks: '', files: [] });

    const fetchIssues = async () => {
        try {
            setLoading(true);
            const response = await axiosPrivate.get('/issues?limit=50');
            let allIssues = response.data.data.issues || [];

            const myDept = user?.department?.toLowerCase();
            const myId = user?._id;

            const relevantIssues = allIssues.filter(item => {
                const status = item.status?.toLowerCase();
                if (['resolved', 'completed'].includes(status)) return false;

                const assignedId = item.staffAssigned?._id || item.staffAssigned;
                if (assignedId === myId) return true;

                const isMyDept = item.department?.toLowerCase() === myDept;
                if (!item.staffAssigned && isMyDept) return true;

                return false;
            });

            setIssues(relevantIssues.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    const handleAssignSelf = async (id) => {
        try {
            await axiosPrivate.patch(`/issues/${id}/assign`, { staffId: user._id });
            fetchIssues();
        } catch (error) {
            console.error(error);
        }
    };

    const handleStartWork = async (id) => {
        try {
            await axiosPrivate.patch(`/issues/${id}/status`, { status: 'In Progress' });
            fetchIssues();
        } catch (error) {
            console.error(error);
        }
    };

    const handleResolveSubmit = async () => {
        if (!resolutionData.remarks) return;
        try {
            setResolving(true);
            const { issueId } = resolveModal;

            // 1. Submit Remarks
            await axiosPrivate.patch(`/issues/${issueId}/remarks`, { remarks: resolutionData.remarks });

            // 2. Upload Media if any
            if (resolutionData.files.length > 0) {
                const formData = new FormData();
                resolutionData.files.forEach(file => formData.append('files', file));
                await axiosPrivate.post(`/issues/${issueId}/media`, formData);
            }

            // 3. Update Status to Resolved
            await axiosPrivate.patch(`/issues/${issueId}/status`, { status: 'Resolved' });

            setResolveModal({ open: false, issueId: null });
            setResolutionData({ remarks: '', files: [] });
            fetchIssues();
        } catch (error) {
            console.error(error);
        } finally {
            setResolving(false);
        }
    };

    const getStatusChip = (status) => {
        const s = status?.toLowerCase();
        if (s === 'in progress')
            return <Chip size="small" label="In Progress" color="primary" icon={<FiberManualRecord sx={{ fontSize: 10 }} />} sx={{ fontWeight: 700 }} />;
        return <Chip size="small" label="Pending" color="warning" icon={<FiberManualRecord sx={{ fontSize: 10 }} />} sx={{ fontWeight: 700 }} />;
    };

    return (
        <Box>
            <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                        Staff Workspace
                    </Typography>
                    <Typography color="text.secondary">
                        Manage your active assignments and departmental responsibilities.
                    </Typography>
                </Box>
                <IconButton onClick={fetchIssues} sx={{ bgcolor: 'rgba(255,255,255,0.05)', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>
                    <RefreshOutlined />
                </IconButton>
            </Box>

            {loading ? (
                <Box sx={{ width: '100%', mt: 4 }}>
                    <LinearProgress sx={{ borderRadius: 2 }} />
                </Box>
            ) : (
                <Stack spacing={2.5}>
                    {issues.length === 0 ? (
                        <Paper sx={{ p: 12, textAlign: 'center', bgcolor: 'transparent', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: 4 }}>
                            <WorkOutline sx={{ fontSize: 64, color: 'text.muted', mb: 2 }} />
                            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>No Active Tasks</Typography>
                            <Typography color="text.secondary">You've reached inbox zero! New issues for your department will appear here.</Typography>
                        </Paper>
                    ) : (
                        issues.map((issue, index) => {
                            const isAssignedToMe = (issue.staffAssigned?._id || issue.staffAssigned) === user?._id;
                            return (
                                <MotionCard
                                    key={issue._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    sx={{
                                        p: 1,
                                        '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(255,255,255,0.02)' }
                                    }}
                                >
                                    <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                                                <Chip
                                                    label={issue.department}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: 'rgba(255,255,255,0.05)',
                                                        color: 'text.secondary',
                                                        fontWeight: 700,
                                                        fontSize: '0.65rem'
                                                    }}
                                                />
                                                {isAssignedToMe && (
                                                    <Chip
                                                        label="Assigned to Me"
                                                        size="small"
                                                        color="primary"
                                                        variant="outlined"
                                                        sx={{ fontWeight: 700, fontSize: '0.65rem' }}
                                                    />
                                                )}
                                                {getStatusChip(issue.status)}
                                            </Stack>
                                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>{issue.title}</Typography>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                    {issue.description}
                                                </Typography>
                                                <Divider orientation="vertical" flexItem sx={{ opacity: 0.1 }} />
                                                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'primary.light' }}>
                                                    <LocationOnOutlined sx={{ fontSize: 16 }} />
                                                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{issue.location}</Typography>
                                                </Stack>
                                            </Stack>
                                        </Box>

                                        <Box sx={{ ml: 4 }}>
                                            {!issue.staffAssigned ? (
                                                <Button
                                                    variant="contained"
                                                    startIcon={<AssignmentIndOutlined />}
                                                    onClick={() => handleAssignSelf(issue._id)}
                                                    sx={{ py: 1.5, px: 3 }}
                                                >
                                                    Claim Task
                                                </Button>
                                            ) : isAssignedToMe && (
                                                issue.status?.toLowerCase() === 'in progress' ? (
                                                    <Button
                                                        variant="contained"
                                                        color="success"
                                                        startIcon={<CheckCircleOutlined />}
                                                        onClick={() => setResolveModal({ open: true, issueId: issue._id })}
                                                        sx={{ py: 1.5, px: 3 }}
                                                    >
                                                        Finalize
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="contained"
                                                        startIcon={<PlayArrowOutlined />}
                                                        onClick={() => handleStartWork(issue._id)}
                                                        sx={{ py: 1.5, px: 3 }}
                                                    >
                                                        Start Work
                                                    </Button>
                                                )
                                            )}
                                        </Box>
                                    </CardContent>
                                </MotionCard>
                            );
                        })
                    )}
                </Stack>
            )}

            {/* Resolution Modal */}
            <Dialog
                open={resolveModal.open}
                onClose={() => !resolving && setResolveModal({ open: false, issueId: null })}
                maxWidth="sm"
                fullWidth
                PaperProps={{ sx: { borderRadius: 4, bgcolor: 'background.paper' } }}
            >
                <DialogTitle sx={{ fontWeight: 800, px: 4, pt: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Issue Resolution
                    <IconButton size="small" onClick={() => setResolveModal({ open: false, issueId: null })}>
                        <CloseOutlined />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ px: 4, pb: 4 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                        Please provide the closing remarks and upload visual evidence of the resolution.
                    </Typography>

                    <Stack spacing={4}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Resolution Remarks"
                            placeholder="Describe how the issue was fixed..."
                            value={resolutionData.remarks}
                            onChange={(e) => setResolutionData(prev => ({ ...prev, remarks: e.target.value }))}
                            required
                        />

                        <Box>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: 1, mb: 2, display: 'block' }}>
                                PROOF OF RESOLUTION (IMAGES/VIDEO)
                            </Typography>
                            <Button
                                variant="outlined"
                                component="label"
                                fullWidth
                                startIcon={<CloudUploadOutlined />}
                                sx={{ py: 4, borderStyle: 'dashed', borderRadius: 3, bgcolor: 'rgba(255,255,255,0.02)' }}
                            >
                                {resolutionData.files.length > 0
                                    ? `${resolutionData.files.length} files selected`
                                    : 'Upload Evidence'}
                                <input
                                    hidden
                                    multiple
                                    type="file"
                                    onChange={(e) => setResolutionData(prev => ({ ...prev, files: Array.from(e.target.files) }))}
                                />
                            </Button>
                        </Box>
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 4, pt: 0 }}>
                    <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={handleResolveSubmit}
                        disabled={resolving || !resolutionData.remarks}
                        sx={{ py: 2 }}
                    >
                        {resolving ? <CircularProgress size={24} color="inherit" /> : 'Submit Resolution'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default StaffDashboard;
