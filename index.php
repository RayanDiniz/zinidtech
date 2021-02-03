<?php
session_start();
include("./src/functions/conect.php");
include('./src/functions/verifica_login.php');

$pdo_verifica = $conexao_pdo->prepare('SELECT * FROM apps ORDER BY id DESC');
$pdo_verifica->execute();

$titulo_head = 'Bem-vindo ao Nuvem.Space - O lugar certo para sua empresa.';

include('./src/components/Header-html.php');
include('./src/functions/variavel_aviso.php');
?>
  <div class="container-fluide p-5">
    <div class="row">
      <div class="col m-5 text-secondary align-baseline">
        <h1 style="color: #00BFFF">
          <!--<i class="fas fa-angle-double-right fa-2x"></i>-->
          <i class="fa fa-cloud fa-1x" aria-hidden="true"></i>
          Nuvem
        </h1>
        <h4>A Nuvem.space ajuda sua empresa com aplicações que facilitam seu dia a dia de trabalho.
        </h4>
        <hr />
        <p>Faça o cadastro da sua empresa gratuitamente e assine apenas as aplicações que você precisar.</p>
        <a class="btn btn-success btn-lg btn-block" disable href="./pages/cadastro/" role="button">Cadastrar Empresa</a>
      </div>
      
<?php include('./src/components/Login-html.php'); ?>
    </div>

    <div class="row">
      <div class="col">
        <?php
while ($fetch = $pdo_verifica->fetch()) {
				$id_app = $fetch['id'];
        $title = $fetch['titulo'];
        $link = $fetch['link'];
        $preco = $fetch['preco'];
        $descri = $fetch['descricao'];
        $img = $fetch['img'];
/*
VARIAVÉS
<?php echo $link ?>
        <?php echo $img ?>
        <?php echo $title ?>
        <?php echo $descri ?>
        <?php echo $preco ?>
        */
        ?>
        <ul class="d-inline">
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
        </ul>
        <?php
}
?>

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