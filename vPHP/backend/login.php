<?php
  include "./backend/config.php";
  if (isset($_POST['acao'])) {
    $email = $_POST['email'];
    $senha = $_POST['senha'];

    $sql = $pdo->prepare("SELECT * FROM usuarios WHERE email = ?");
    $sql->execute([$email]);

    if ($sql->rowCount() == 1) {
      $info = $sql->fetch();
      if (password_verify($senha, $info['senha'])) {
        $_SESSION['login'] = true;
        $_SESSION['id'] = $info['id'];
        $_SESSION['nome'] = $info['nome'];
        $_SESSION['email'] = $info['email'];
        $_SESSION['tipo'] = $info['tipo'];
        header("Location: ./home");
        die();
      } else {
        //Erro
        $erro_msg = '<div class="alert alert-danger" role="alert"><i class="fas fa-exclamation-circle"></i> E-mail ou senha incorretos!</div>';
      }
    } else {
      //Erro
      $erro_msg = '<div class="alert alert-danger" role="alert"><i class="fas fa-exclamation-circle"></i> Usuário não encontrado.</div>';
    }
  }
?>