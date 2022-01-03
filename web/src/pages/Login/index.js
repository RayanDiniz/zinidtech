import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Image, Button, Form } from 'react-bootstrap';
import { FaArrowLeft } from "react-icons/fa";

import Logo from '../../components/Logo';
//import api from '../../services/api';
import "./Styles.css";
import logo from "../../assets/login-illustration.jpg";

export default function Login() {
  return(
    <Container>
      <Row>
        <Logo />
        <Col className="linklogin">
          <Link to="/" className="btnLink">
            <FaArrowLeft />
            voltar
          </Link>
        </Col>
      </Row>

      <Row className="formCenter">
        <Form className="form">
          <Image src={logo} fluid rounded alt="login" />
          <input type="email" placeholder="Login" />
          <input type="password" placeholder="Senha" />

          <Form.Row className="formCenter">
            <Button type="submit" variant="danger" size="lg">Entrar</Button>
          </Form.Row>

          <Link to="/cadastro" className="btnLink">Cadastre-se</Link>
        </Form>
      </Row>

      <Row>
        <Col className="rdiniz">&copy;RayanDiniz</Col>
      </Row>

    </Container>
  )
}