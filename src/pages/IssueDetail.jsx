import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Typography,
    Grid,
    Paper,
    Button,
    Stack,
    Avatar,
    Chip,
    Divider,
    TextField,
    IconButton,
    Tooltip,
    useTheme,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Select,
    FormControl,
    InputLabel
} from '@mui/material';
import {
    ArrowBackIosNewOutlined,
    LocationOnOutlined,
    AccessTimeOutlined,
    AccountCircleOutlined,
    ForumOutlined,
    SendOutlined,
    ThumbUpOutlined,
    EditOutlined,
    AssignmentIndOutlined,
    DeleteOutline,
    FiberManualRecord,
    GroupsOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import ImageModal from '../components/ImageModal';

const MotionPaper = motion.create(Paper);

const IssueDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const theme = useTheme();
    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState('');
    const [openEdit, setOpenEdit] = useState(false);
    const [openAssign, setOpenAssign] = useState(false);
    const [editData, setEditData] = useState({});
    const [staffList, setStaffList] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [lightbox, setLightbox] = useState({ open: false, src: '' });
    const user = JSON.parse(localStorage.getItem('user'));
    const isAdminOrDept = user?.role === 'admin' || user?.role === 'dept';

    const fetchIssue = async () => {
        try {
            const res = await axiosPrivate.get(`/issues/${id}`);
            setIssue(res.data.data);
            setEditData(res.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStaff = async () => {
        try {
            const res = await axiosPrivate.get('/users/admin/all');
            const allUsers = res.data.data.users || res.data.data;
            setStaffList(allUsers.filter(u => u.role === 'staff' || u.role === 'worker'));
        } catch (error) {
            console.error("Failed to fetch staff", error);
        }
    };

    const handleUpdate = async () => {
        try {
            setSubmitting(true);
            await axiosPrivate.patch(`/issues/${id}/details`, editData);
            setOpenEdit(false);
            fetchIssue();
        } catch (error) {
            console.error("Update failed", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleAssign = async (staffId) => {
        try {
            setSubmitting(true);
            await axiosPrivate.patch(`/issues/${id}/assign`, { staffId });
            setOpenAssign(false);
            fetchIssue();
        } catch (error) {
            console.error("Assignment failed", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to permanently delete this issue? This action cannot be undone.")) return;
        try {
            setSubmitting(true);
            await axiosPrivate.delete(`/issues/${id}`);
            navigate('/feed');
        } catch (error) {
            console.error("Delete failed", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpvote = async () => {
        try {
            await axiosPrivate.post(`/issues/${id}/upvote`);
            fetchIssue();
        } catch (error) {
            console.error("Upvote failed", error);
        }
    };

    const handleComment = async () => {
        if (!comment.trim()) return;
        try {
            await axiosPrivate.post(`/issues/${id}/feedback`, {
                rating: 5, // Default for comment-only interactions
                comment: comment
            });
            setComment('');
            fetchIssue();
        } catch (error) {
            console.error("Comment failed", error);
        }
    };

    useEffect(() => {
        fetchIssue();
        if (isAdminOrDept) fetchStaff();
    }, [id]);

    const getStatusConfig = (status) => {
        const s = status?.toLowerCase();
        if (s === 'resolved' || s === 'completed')
            return { label: 'Resolved', color: 'success', icon: <CheckCircleOutlined sx={{ fontSize: 14 }} /> };
        if (s === 'in progress')
            return { label: 'In Progress', color: 'primary', icon: <FiberManualRecord sx={{ fontSize: 10 }} /> };
        return { label: 'Pending', color: 'warning', icon: <FiberManualRecord sx={{ fontSize: 10 }} /> };
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
        </Box>
    );

    if (!issue) return (
        <Typography variant="h6" color="error" textAlign="center">Issue not found</Typography>
    );

    const status = getStatusConfig(issue.status);

    return (
        <Box maxWidth="lg" sx={{ mx: 'auto' }}>
            <Button
                startIcon={<ArrowBackIosNewOutlined sx={{ fontSize: 16 }} />}
                onClick={() => navigate(-1)}
                sx={{ mb: 4, color: 'text.secondary', fontWeight: 700 }}
            >
                Back to Feed
            </Button>

            <Grid container spacing={4}>
                {/* Left Column: Media & Discussion */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Stack spacing={4}>
                        <MotionPaper
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            sx={{
                                borderRadius: 4,
                                overflow: 'hidden',
                                border: '1px solid rgba(255,255,255,0.05)',
                                bgcolor: 'transparent'
                            }}
                        >
                            {issue.media && issue.media.length > 0 ? (
                                <Box>
                                    <Box
                                        component="img"
                                        src={issue.media[0]}
                                        onClick={() => setLightbox({ open: true, src: issue.media[0] })}
                                        sx={{
                                            width: '100%',
                                            height: 450,
                                            objectFit: 'cover',
                                            cursor: 'pointer',
                                            transition: 'transform 0.3s',
                                            '&:hover': { transform: 'scale(1.02)' }
                                        }}
                                    />
                                    {issue.media.length > 1 && (
                                        <Stack direction="row" spacing={2} sx={{ p: 2, overflowX: 'auto' }}>
                                            {issue.media.slice(1).map((m, i) => (
                                                <Box
                                                    key={i}
                                                    component="img"
                                                    src={m}
                                                    onClick={() => setLightbox({ open: true, src: m })}
                                                    sx={{
                                                        width: 100,
                                                        height: 100,
                                                        borderRadius: 2,
                                                        objectFit: 'cover',
                                                        cursor: 'pointer',
                                                        border: '2px solid rgba(255,255,255,0.1)',
                                                        '&:hover': { borderColor: 'primary.main' }
                                                    }}
                                                />
                                            ))}
                                        </Stack>
                                    )}
                                </Box>
                            ) : (
                                <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255,255,255,0.02)' }}>
                                    <Typography color="text.secondary">No visual evidence provided</Typography>
                                </Box>
                            )}
                        </MotionPaper>

                        <Paper sx={{ p: 4, borderRadius: 4 }}>
                            <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ForumOutlined color="primary" />
                                Discussion & Progress
                            </Typography>

                            <Box sx={{ mb: 4, minHeight: 150, maxHeight: 400, overflowY: 'auto' }}>
                                {(issue.remarks || (issue.feedbacks && issue.feedbacks.length > 0)) ? (
                                    <Stack spacing={2}>
                                        {issue.remarks && (
                                            <Box sx={{ p: 3, borderRadius: 3, bgcolor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                                <Typography variant="subtitle2" color="success.main" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <CheckCircleOutlined sx={{ fontSize: 16 }} />
                                                    RESOLUTION NOTE
                                                </Typography>
                                                <Typography variant="body2">{issue.remarks}</Typography>
                                            </Box>
                                        )}
                                        {issue.feedbacks?.map((f, i) => (
                                            <Box key={i} sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                                                    <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem', bgcolor: 'primary.dark' }}>
                                                        {f.user?.fullName?.charAt(0) || 'U'}
                                                    </Avatar>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                                        {f.user?.fullName || 'Community User'}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {formatDistanceToNow(new Date(f.date), { addSuffix: true })}
                                                    </Typography>
                                                </Stack>
                                                <Typography variant="body2" color="text.secondary">
                                                    {f.comment}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Stack>
                                ) : (
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 4 }}>
                                        No recent activity or comments.
                                    </Typography>
                                )}
                            </Box>

                            <Stack direction="row" spacing={2} alignItems="center">
                                <TextField
                                    fullWidth
                                    placeholder="Share an update or comment..."
                                    variant="outlined"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                                />
                                <IconButton
                                    onClick={handleComment}
                                    sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' }, width: 56, height: 56 }}>
                                    <SendOutlined />
                                </IconButton>
                            </Stack>
                        </Paper>
                    </Stack>
                </Grid>

                {/* Right Column: Metadata & Actions */}
                <Grid size={{ xs: 12, md: 5 }}>
                    <Stack spacing={3}>
                        <MotionPaper
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            sx={{ p: 4, borderRadius: 4 }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                                <Chip
                                    label={status.label}
                                    color={status.color}
                                    icon={status.icon}
                                    sx={{ fontWeight: 800, px: 1 }}
                                />
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ color: 'text.secondary' }}>
                                    <AccessTimeOutlined sx={{ fontSize: 16 }} />
                                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                        {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                                    </Typography>
                                </Stack>
                            </Box>

                            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                                {isAdminOrDept && (
                                    <>
                                        <Tooltip title="Edit Issue Details">
                                            <IconButton size="small" onClick={() => setOpenEdit(true)} sx={{ color: 'primary.main' }}>
                                                <EditOutlined fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Assign Staff">
                                            <IconButton size="small" onClick={() => setOpenAssign(true)} sx={{ color: 'secondary.main' }}>
                                                <AssignmentIndOutlined fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete Issue">
                                            <IconButton size="small" onClick={handleDelete} sx={{ color: 'error.main' }}>
                                                <DeleteOutline fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </>
                                )}
                            </Stack>

                            <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, lineHeight: 1.2 }}>{issue.title}</Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 6, lineHeight: 1.6 }}>{issue.description}</Typography>

                            <Divider sx={{ mb: 4, opacity: 0.1 }} />

                            <Stack spacing={3}>
                                <Stack direction="row" spacing={3} alignItems="center">
                                    <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                                        <LocationOnOutlined />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: 1 }}>LOCATION</Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 600 }}>{issue.location}</Typography>
                                    </Box>
                                </Stack>

                                <Stack direction="row" spacing={3} alignItems="center">
                                    <Avatar sx={{ bgcolor: 'secondary.main', width: 48, height: 48 }}>
                                        <GroupsOutlined />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: 1 }}>DEPARTMENT</Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 600 }}>{issue.department}</Typography>
                                    </Box>
                                </Stack>

                                <Stack direction="row" spacing={3} alignItems="center">
                                    <Avatar sx={{ bgcolor: 'info.main', width: 48, height: 48 }}>
                                        <AccountCircleOutlined />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: 1 }}>ASSIGNED STAFF</Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 600 }}>{issue.staffAssigned?.fullName || 'Unassigned'}</Typography>
                                    </Box>
                                </Stack>
                            </Stack>
                        </MotionPaper>

                        <Paper sx={{ p: 4, borderRadius: 4, textAlign: 'center', background: 'linear-gradient(135deg, rgba(37,99,235,0.05) 0%, rgba(14,165,233,0.05) 100%)', border: '1px dashed rgba(37,99,235,0.2)' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Are you facing similar issues in this area?
                            </Typography>
                            <Button
                                fullWidth
                                variant={issue.voteState?.upvoted ? "contained" : "outlined"}
                                startIcon={<ThumbUpOutlined />}
                                onClick={handleUpvote}
                                sx={{ py: 1.5, borderRadius: 2, fontWeight: 700 }}
                            >
                                {issue.voteState?.upvoted ? 'Upvoted' : 'Me Too'} ({issue.voteCounts?.upvotes || 0})
                            </Button>
                        </Paper>
                    </Stack>
                </Grid>
            </Grid>

            {/* Edit Modal */}
            <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 800 }}>Refine Issue Parameters</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Title"
                            value={editData.title}
                            onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
                        />
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Description"
                            value={editData.description}
                            onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
                        />
                        <FormControl fullWidth>
                            <InputLabel>Priority</InputLabel>
                            <Select
                                value={editData.priority || 'Medium'}
                                label="Priority"
                                onChange={(e) => setEditData(prev => ({ ...prev, priority: e.target.value }))}
                            >
                                <MenuItem value="Low">Low</MenuItem>
                                <MenuItem value="Medium">Medium</MenuItem>
                                <MenuItem value="High">High</MenuItem>
                                <MenuItem value="Critical">Critical</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            label="Location"
                            value={editData.location}
                            onChange={(e) => setEditData(prev => ({ ...prev, location: e.target.value }))}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleUpdate} disabled={submitting}>
                        {submitting ? <CircularProgress size={24} /> : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Assignment Modal */}
            <Dialog open={openAssign} onClose={() => setOpenAssign(false)} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ fontWeight: 800 }}>Assign Resolver</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Select a qualified staff member or worker for this task.
                        {user.role === 'dept' && ` Only displaying staff from ${user.deptUnder}.`}
                    </Typography>
                    <Stack spacing={2}>
                        {staffList
                            .filter(s => user.role === 'admin' || s.deptUnder === issue.department)
                            .map((staff) => (
                                <Box
                                    key={staff._id}
                                    sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }
                                    }}
                                >
                                    <Box>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{staff.fullName}</Typography>
                                        <Typography variant="caption" color="text.secondary">{staff.uid} • {staff.deptUnder}</Typography>
                                    </Box>
                                    <Button size="small" variant="contained" onClick={() => handleAssign(staff._id)}>
                                        Assign
                                    </Button>
                                </Box>
                            ))}
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpenAssign(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            <ImageModal
                open={lightbox.open}
                onClose={() => setLightbox({ open: false, src: '' })}
                imageSrc={lightbox.src}
            />
        </Box>
    );
};

export default IssueDetail;
