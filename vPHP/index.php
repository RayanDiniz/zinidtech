<?php
session_start();
if (isset($_SESSION['login'])) {
  if ($_GET) {
    if (isset($_GET['sair'])) {
      session_destroy();
      header('Location: https://zinidtech.com.br/');
      die();
    }
    include("https://zinidtech.com.br/src/components/Header.php");
    $url = explode('/', $_GET['url']);
    require_once './src/pages/' . $url[0] . '.php';
    include("https://zinidtech.com.br/src/components/FooterLogin.php");
  } else {
    header('Location: ./home');
  }
} else {
  include("https://zinidtech.com.br/src/components/Header.php");
  if ($_GET) {
    $url = explode('/', $_GET['url']);
    require_once 'https://zinidtech.com.br/src/pages/' . $url[0] . '.php';
    include("https://zinidtech.com.br/src/components/FooterLogoff.php");
  } else {
    include("https://zinidtech.com.br/backend/login.php");
    include("https://zinidtech.com.br/src/components/Login.php");
  }
}
include("https://zinidtech.com.br/src/components/Footer.php");