<?php
if (isset($_SESSION['login'])) {
  include("./backend/usuario.php");
  include("./src/components/HeaderBar.php");
?>
  <!--Home-->
  <main class="container p-4" id="nuser">
    <form method="post">
      <input type="text" name="tipo" placeholder="tipo">
      <input type="email" name="email" placeholder="Email">
      <input type="password" name="senha" placeholder="Senha">
      <input type="text" name="nome" placeholder="Nome">
      <input type="submit" name="acao" value="Criar">
    </form>
  </main>
<?php
} else {
  header('Location: ../');
}
?>