<?php
session_start();// Variáveis da conexão
$base_dados  = 'nuvemspace';
$usuario_bd  = 'root';
$senha_bd    = 'Lambchgoyw123';
$host_db     = '35.247.193.208';
$charset_db  = 'UTF8';
/*$conexao_pdo = " ";*/

// Concatenação das variáveis para detalhes da classe PDO
$detalhes_pdo  = 'mysql:host=' . $host_db . ';';
$detalhes_pdo .= 'dbname='. $base_dados . ';';
$detalhes_pdo .= 'charset=' . $charset_db . ';';

// Tenta conectar
try {
    // Cria a conexão PDO com a base de dados
    $conexao_pdo = new PDO($detalhes_pdo, $usuario_bd, $senha_bd);
} catch (PDOException $e) {
    // Se der algo errado, mostra o erro PDO
    print "Erro: " . $e->getMessage() . "<br/>";
   
    // Mata o script
    die();
}

include('./src/functions/verifica_login.php');

$titulo_head = 'Bem-vindo ao Nuvem.Space - O lugar certo para sua empresa.';

include('./src/components/Header-html.php');
include('./src/functions/variavel_aviso.php');

$pdo_verifica = $conexao_pdo->prepare('SELECT * FROM apps ORDER BY id DESC');
$pdo_verifica->execute();
?>
<div class="container-fluide p-5">
  <div class="row">
    <div class="col m-5 text-secondary align-baseline">
      <h1 style="color: #00BFFF">
        <i class="fa fa-cloud fa-1x" aria-hidden="true"></i>
        Nuvem
      </h1>
      <h4>A Nuvem.space ajuda sua empresa com aplicações que facilitam seu dia a dia de trabalho.
      </h4>
      <hr />
      <p>Faça o cadastro da sua empresa gratuitamente e assine apenas as aplicações que você precisar.</p>
      <a class="btn btn-success btn-lg btn-block" disable href="./pages/cadastro/" role="button">Cadastrar Empresa</a>
    </div>

    <div class="col shadow p-3 m-5 bg-white rounded-lg">
      <form action="./src/profile.php" method="post">
        <?php if (!empty($_SESSION['login_erro'])) :
						echo "<div class='alert alert-danger'>" . $_SESSION['login_erro'] . "</div>";
						$_SESSION['login_erro'] = '';
					endif; ?>
        <div class=" input-group input-group-lg mt-3">
          <div class="input-group-prepend">
            <span class="input-group-text"><i class="fa fa-user" aria-hidden="true"></i></span>
          </div>
          <input type="text" name="usuario" id="" class="form-control" placeholder="Usuário da Empresa"
            aria-describedby="helpId" required />
        </div>
        <div class=" input-group input-group-lg mt-3">
          <div class="input-group-prepend">
            <span class="input-group-text"><i class="fa fa-key" aria-hidden="true"></i></span>
          </div>
          <input type="password" name="senha" id="" class="form-control" placeholder="Senha"
            aria-describedby="helpId" required />
        </div>
        <button type="sumit" class="btn btn-primary btn-lg btn-block mt-3">Entrar</button>
        <hr />
        <small id="helpId" class="text-muted">Caso tenha esquecido sua senha entre em contato com o <a href="https://linkwhats.app/8a025b">Desenvolvedor</a></small>
      </form>
    </div>
  </div>

  <div class="row text-center">
    <div class="col">
      <ul class="d-inline">
      <?php
while ($fetch = $pdo_verifica->fetch()) {
				$id_app = $fetch['id'];
        $title = $fetch['titulo'];
        $link = $fetch['link'];
        $preco = $fetch['preco'];
        $descri = $fetch['descricao'];
        $img = $fetch['img'];
      ?>
        <li class="d-inline-block mb-4">

          <div class="card" style="width: 16rem;">
            <img class="card-img-top" style="height: 180px" src="<?php echo $img ?>" alt="<?php echo $title ?>">
            <div class="card-body">
              <h5 class="card-title"><?php echo $title ?></h5>
              <p class="card-text"><?php echo $descri ?></p>

              <p class="text-success">R$ <?php echo $preco ?> / mês</p>
              <a href="<?php echo $link ?>" class="btn btn-primary">Assine Já!</a>
            </div>
          </div>
        </li>
<?php
}
?>
      </ul>
    </div>
  </div>
  <div class="row text-center text-muted mb-0 mt-3">
    <div class="col">
      <hr>
      <p>Desenvolvido por RayanDiniz &copy;</p>
    </div>
  </div>
</div>
<?php include('./src/components/Footer-html.php'); ?>