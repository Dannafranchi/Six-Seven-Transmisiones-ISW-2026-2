import React, { useState } from 'react';
import { Form, Input, Modal, Select, message } from 'antd';
import { crearUsuario } from '../../services/usuarios.api';


const LARGO_MINIMO_PASSWORD = 5;

const UsuarioModal = ({ abierto, opcionesRol, onCerrar, onGuardado }) => {
  const [form] = Form.useForm();
  const [mensaje, contextoMensaje] = message.useMessage();
  const [guardando, setGuardando] = useState(false);

  const cerrar = () => {
    if (guardando) return;
    form.resetFields();
    onCerrar();
  };

  const guardar = async (valores) => {
    setGuardando(true);

    try {
      await crearUsuario({ ...valores, email: valores.email.trim() });
      mensaje.success('Usuario creado.');
      form.resetFields();
      onCerrar();
      await onGuardado();
    } catch (error) {
      mensaje.error(error.message || 'No se pudo crear el usuario.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      {contextoMensaje}

      <Modal
        centered
        title="Nuevo usuario"
        open={abierto}
        onCancel={cerrar}
        onOk={() => form.submit()}
        okText="Crear usuario"
        cancelText="Cancelar"
        confirmLoading={guardando}
      >
        <Form form={form} layout="vertical" onFinish={guardar}>
          <Form.Item
            name="name"
            label="Nombre"
            rules={[{ required: true, whitespace: true, message: 'Escribe el nombre.' }]}
          >
            <Input placeholder="Ej: Juan Pérez" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Correo"
            rules={[
              { required: true, message: 'Escribe el correo.' },
              { type: 'email', message: 'El correo no es válido.' },
            ]}
          >
            <Input placeholder="Ej: juan@sixseven.cl" autoComplete="off" />
          </Form.Item>

          <Form.Item
            name="rut"
            label="RUT"
            rules={[
              { required: true, message: 'Escribe el RUT.' },
              {
                pattern: /^\d{7,8}-[\dkK]$/,
                message: 'El RUT debe tener el formato 12345678-5.',
              },
            ]}
          >
            <Input placeholder="12345678-5" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Contraseña inicial"
            rules={[
              { required: true, message: 'Escribe una contraseña.' },
              {
                min: LARGO_MINIMO_PASSWORD,
                message: `La contraseña debe tener al menos ${LARGO_MINIMO_PASSWORD} caracteres.`,
              },
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>

          <Form.Item
            name="rol"
            label="Rol"
            rules={[{ required: true, message: 'Elige un rol.' }]}
          >
            <Select placeholder="Elige un rol" options={opcionesRol} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default UsuarioModal;