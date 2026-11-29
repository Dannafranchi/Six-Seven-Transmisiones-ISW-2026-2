import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input } from 'antd';
import { iniciarSesion } from '../services/auth.api';
import { guardarSesion } from '../utils/sesion';

const Login = () => {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const entrar = async ({ email, password }) => {
    setCargando(true);
    setError(null);
    try {
      const sesion = await iniciarSesion(email, password);
      guardarSesion(sesion);
      navigate('/inicio', { replace: true });
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f4f6f8',
        padding: 16,
      }}
    >
      <Card title="SixSeven · Iniciar sesión" style={{ width: '100%', maxWidth: 380 }}>
        {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}
        <Form layout="vertical" onFinish={entrar} requiredMark={false}>
          <Form.Item
            label="Correo"
            name="email"
            rules={[
              { required: true, message: 'Ingresa tu correo' },
              { type: 'email', message: 'El correo no es válido' },
            ]}
          >
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item
            label="Contraseña"
            name="password"
            rules={[{ required: true, message: 'Ingresa tu contraseña' }]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={cargando}>
            Entrar
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default Login;