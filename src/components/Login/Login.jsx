import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './Login.module.scss';
import { Eye, EyeOff, User, Lock, ArrowRight, CheckCircle } from 'lucide-react';

const Login = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [touched, setTouched] = useState({ username: false, password: false });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const validate = (name, value) => {
    let error = '';
    if (!value.trim()) {
      error = `${name === 'username' ? 'Username' : 'Password'} is required`;
    } else if (name === 'password' && value.length < 6) {
      error = 'Password must be at least 6 characters';
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({ ...credentials, [name]: value });
    if (touched[name]) {
      setErrors({ ...errors, [name]: validate(name, value) });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    setErrors({ ...errors, [name]: validate(name, value) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const usernameError = validate('username', credentials.username);
    const passwordError = validate('password', credentials.password);

    if (usernameError || passwordError) {
      setErrors({ username: usernameError, password: passwordError });
      setTouched({ username: true, password: true });
      return;
    }

    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (credentials.username === 'user' && credentials.password === 'password') {
      login(credentials.username);
      setCredentials({ username: '', password: '' });
      setErrors({});
      setTouched({ username: false, password: false });
    } else {
      setErrors({ form: 'Invalid credentials. Please try again.' });
    }
    
    setIsLoading(false);
  };

  const hasValidCredentials = credentials.username === 'user' && credentials.password === 'password';

  return (
    <div className={styles.loginContainer}>
      <div className={styles.backgroundAnimation}>
        <div className={styles.circle1}></div>
        <div className={styles.circle2}></div>
        <div className={styles.circle3}></div>
      </div>
      
      <div className={styles.loginCard}>
        <div className={styles.cardHeader}>
          <h1 className={styles.title}>Welcome Back</h1>
          <p className={styles.subtitle}>Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.loginForm}>
          <div className={styles.formGroup}>
            <label htmlFor="username" className={styles.label}>
              <User size={16} />
              Username
            </label>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                id="username"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.input} ${
                  errors.username && touched.username ? styles.inputError : ''
                } ${
                  touched.username && !errors.username ? styles.inputSuccess : ''
                }`}
                placeholder="Enter your username"
                disabled={isLoading}
              />
              {touched.username && !errors.username && credentials.username && (
                <CheckCircle size={16} className={styles.successIcon} />
              )}
            </div>
            {touched.username && errors.username && (
              <span className={styles.fieldError}>{errors.username}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              <Lock size={16} />
              Password
            </label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.input} ${
                  errors.password && touched.password ? styles.inputError : ''
                } ${
                  touched.password && !errors.password ? styles.inputSuccess : ''
                }`}
                placeholder="Enter your password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={styles.eyeButton}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {touched.password && errors.password && (
              <span className={styles.fieldError}>{errors.password}</span>
            )}
          </div>

          {errors.form && (
            <div className={styles.errorMessage}>
              <div className={styles.errorIcon}>⚠️</div>
              {errors.form}
            </div>
          )}

          {/* {hasValidCredentials && !errors.form && (
            <div className={styles.successMessage}>
              <CheckCircle size={16} />
              Valid credentials - Ready to sign in!
            </div>
          )} */}

          <button 
            type="submit" 
            className={`${styles.loginButton} ${isLoading ? styles.loading : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className={styles.spinner}></div>
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className={styles.footer}>
          <p>Don't have an account? <a href="#" className={styles.link}>Sign up</a></p>
        </div>
      </div>
    </div>
  );
};

export default Login;