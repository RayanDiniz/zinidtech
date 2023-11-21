<?php
session_start();
if (isset($_SESSION['login'])) {
  if ($_GET) {
    if (isset($_GET['sair'])) {
      session_destroy();
      header('Location: ./');
      die();
    }
    include("./src/components/Header.php");
    $url = explode('/', $_GET['url']);
    require_once './src/pages/' . $url[0] . '.php';
    include("./src/components/FooterLogin.php");
  } else {
    header('Location: ./home');
  }
} else {
  include("./src/components/Header.php");
  if ($_GET) {
    $url = explode('/', $_GET['url']);
    require_once './src/pages/' . $url[0] . '.php';
    include("./src/components/FooterLogoff.php");
  } else {
    include("./backend/login.php");
    include("./src/components/Login.php");
  }
}
include("./src/components/Footer.php");