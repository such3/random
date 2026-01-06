import axios from 'axios';

// const BASE_URL = 'https://api.suchee.space/api/v1'; // Production
const BASE_URL = 'http://localhost:5000/api/v1'; // Local Backend

export const axiosPublic = axios.create({
    baseURL: BASE_URL,
});

export const axiosPrivate = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
});

// Request Interceptor
axiosPrivate.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor
axiosPrivate.interceptors.response.use(
    (response) => response,
    async (error) => {
        const prevRequest = error?.config;
        if (error?.response?.status === 401 && !prevRequest?._retry) {
            prevRequest._retry = true;
            try {
                const response = await axiosPublic.post('/users/refresh', {}, { withCredentials: true });
                const newAccessToken = response.data?.data?.accessToken;

                if (newAccessToken) {
                    localStorage.setItem('accessToken', newAccessToken);
                    prevRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                    return axiosPrivate(prevRequest);
                }
            } catch (refreshError) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);
