<?php
include('config.php');
if (isset($_POST['acao'])) {
  $email = $_POST['email'];
  $senha = $_POST['senha'];
  $nome = $_POST['nome'];
  $tipo = $_POST['tipo'];
  $criptografada = password_hash($senha, PASSWORD_DEFAULT);
  if ($email == '' || $senha == '' || $nome == '' || $tipo == '') {
    echo 'Preencha todos os campos.';
  } else {
    $sql = $pdo->prepare("INSERT INTO usuarios VALUES (null, ?, ?, ?, ?)");
    $sql->execute([$email, $criptografada, $nome, $tipo]);
    echo 'Usuário cadastrado com sucesso';
  }
}
