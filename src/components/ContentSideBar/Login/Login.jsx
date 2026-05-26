import InputCommon from '@components/InputCommon/InputCommon';
import styles from './styles.module.scss';
import Button from '@components/Button/Button';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState } from 'react';
import { useContext } from 'react';
import { ToastContext } from '@/contexts/ToastProvider';
import { register, signIn, getInfo } from '@/apis/authService';
import Cookies from 'js-cookie';
import { SideBarContext } from '@/contexts/SideBarProvider';
import { StoreContext } from '@/contexts/storeProvider';

function Login() {
    const { container, title, boxRememberMe, lostPw } = styles;
    const [isRegister, setIsRegister] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const { toast } = useContext(ToastContext);
    const { setIsOpen, handleGetListProductsCart } = useContext(SideBarContext);
    const { setUserId } = useContext(StoreContext);

    const formik = useFormik({
        initialValues: {
            email: '',
            password: ''
        },
        validationSchema: Yup.object({
            email: Yup.string()
                .email('Invalid email')
                .required('Email is required'),
            password: Yup.string()
                .min(6, 'Password must be at least 6 characters')
                .required('Password is required'),
            cfmpassword: Yup.string().oneOf(
                [Yup.ref('password'), null],
                'Passwords must match'
            )
        }),

        onSubmit: async (values) => {
            console.log(values);
            if (isLoading) return;

            const { email: username, password } = values;

            setIsLoading(true);

            if (isRegister) {
                await register({ username, password })
                    .then((res) => {
                        toast.success(res.data.message);
                        setIsLoading(false);
                    })
                    .catch((err) => {
                        toast.error(err.response.data.message);
                        setIsLoading(false);
                    });
            }

            if (!isRegister) {
                await signIn({ username, password })
                    .then((res) => {
                        setIsLoading(false);
                        const { id, token, refreshToken } = res.data;
                        setUserId(id);
                        Cookies.set('token', token);
                        Cookies.set('refreshToken', refreshToken);
                        Cookies.set('userId', id);
                        toast.success('Sign in successfully!');
                        setIsOpen(false);
                        handleGetListProductsCart(id, 'cart');
                    })
                    .catch((err) => {
                        setIsLoading(false);
                        toast.error('Sign in failed!');
                    });
            }
        }
        
        
    });

    const forgotPasswordFormik = useFormik({
        initialValues: {
            email: ''
        },
        validationSchema: Yup.object({
            email: Yup.string()
                .email('Invalid email')
                .required('Email is required')
        }),
        onSubmit: async (values) => {
            if (isLoading) return;
            setIsLoading(true);
            try {
                // Đây là nơi bạn sẽ gọi API để yêu cầu đặt lại mật khẩu
                // Ví dụ: await requestPasswordResetAPI(values.email);
                console.log('Requesting password reset for:', values.email);
                toast.success(
                    'If an account with that email exists, a password reset link has been sent.'
                );
                setIsForgotPassword(false); // Quay lại màn hình đăng nhập hoặc hiển thị thông báo thành công
                forgotPasswordFormik.resetForm();
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                        'Failed to send password reset email. Please try again.'
                );
            } finally {
                setIsLoading(false);
            }
        }
    });

    const handleToggle = () => {
        setIsRegister(!isRegister);
        formik.resetForm();
    };

    const handleLostPasswordClick = () => {
        setIsForgotPassword(true);
        setIsRegister(false); // Đảm bảo không ở chế độ đăng ký
        formik.resetForm(); // Reset form đăng nhập/đăng ký chính
    };

    if (isForgotPassword) {
        return (
            <div className={container}>
                <div className={title}>RESET YOUR PASSWORD</div>
                <p style={{ margin: '10px 0 20px', fontSize: '14px', color: '#555', textAlign: 'center' }}>
                    Enter your email address and we'll send you a link to reset your password.
                </p>
                <form onSubmit={forgotPasswordFormik.handleSubmit}>
                    <InputCommon
                        id='email'
                        name='email' // Quan trọng cho Formik
                        label='Email address'
                        type='text'
                        isRequired
                        formik={forgotPasswordFormik}
                    />
                    <Button
                        content={isLoading ? 'SENDING...' : 'SEND RESET LINK'}
                        type='submit'
                        disabled={isLoading}
                        style={{ marginTop: '20px', width: '100%' }}
                    />
                </form>
                <Button
                    content={'Back to Login'}
                    isPriamry={false}
                    style={{ marginTop: '15px', width: '100%' }}
                    onClick={() => {
                        setIsForgotPassword(false);
                        forgotPasswordFormik.resetForm();
                    }}
                />
            </div>
        );
    }

    return (
        <div className={container}>
            <div className={title}>{isRegister ? 'SIGN UP' : 'SIGN IN'}</div>

            <form 
            onSubmit={formik.handleSubmit}>
                <InputCommon
                    id='email'
                    label='Email'
                    type='text'
                    isRequired
                    formik={formik}
                />

                <InputCommon
                    id='password'
                    label='Password'
                    type='password'
                    isRequired
                    formik={formik}
                />

                {isRegister && (
                    <InputCommon
                        id='cfmpassword'
                        label='Confirm password'
                        type='password'
                        isRequired
                        formik={formik}
                    />
                )}

                {!isRegister && (
                    <div className={boxRememberMe}>
                        <input type='checkbox' />
                        <span>Remember me</span>
                    </div>
                )}

                <Button
                    content={
                        isLoading
                            ? 'LOADING...'
                            : isRegister
                            ? 'REGISTER'
                            : 'LOGIN'
                    }
                    type='submit'
                />
            </form>

            <Button
                content={
                    isRegister
                        ? 'Already have an account?'
                        : 'Don’t have an account?'
                }
                isPriamry={false}
                style={{ marginTop: '10px' }}
                onClick={handleToggle}
            />

            {!isRegister && (
                <div className={lostPw} onClick={handleLostPasswordClick} style={{cursor: 'pointer'}}>
                    Lost your password?
                </div>
            )}
        </div>
    );
}

export default Login;
