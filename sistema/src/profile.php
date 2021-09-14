<?php
include('./functions/conect.php');
include('./functions/verifica_login.php');
include('./functions/redirect.php');
$empresauser = $_SESSION['nome_usuario'];
$titulo_head = "Bem vindo a Nuvem ". $empresauser;
include('./components/Header.php');
include('./functions/variavel_aviso.php');
?>
<nav class="navbar navbar-expand-lg navbar-dark fixed-top bg-primary">
    <a class="navbar-brand" href="profile.php">
        <img src="img/company-default.png" alt="Empresa" width="30" height="30" class="d-inline-block align-top rounded-circle shawdom border border-success" />
        <?php echo $_SESSION['nome_usuario'] ?>
    </a>
    <button class="navbar-toggler d-lg-none" type="button" data-toggle="collapse" data-target="#collapsibleNavId" aria-controls="collapsibleNavId"
        aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="collapsibleNavId">
        <ul class="navbar-nav mr-auto mt-2 mt-lg-0">

        </ul>
        <a class="navbar-nav btn btn-primary" href="./functions/sair.php" role="button">
            <i class="fas fa-sign-out-alt"> Sair</i>
        </a>
    </div>
</nav>

<div class="container-fluid pt-5">
    <div class="row">
        <div class="col text-center p-4">
        
            <img src="img/user-default.jpg"  class="rounded-circle shadow m-2" width="100" height="100" alt="usuario"/>
            
            <h5><?php echo $_SESSION['nome_usuario'] ?></h5>
            <small>@<?php echo $_SESSION['usuario'] ?></small>
            <hr />
            <ul class="list-unstyled">
                <li>Identificação: <?php echo $_SESSION['user_id'] ?>.</li>
                <li>Cargo: Administrativo.</li>
                <?php if ($_SESSION['master'] === 'adm') { ?>
                <li>Administrador do Sistema</li>
                <?php    }; ?>
            </ul>
            <hr />
        </div>

        <div class="col">
            <h4 class="text-secondary">Srviços Contratados:</h4>
            <?php echo $AVISO ?>
            <hr />
        </div>
    </div>

<h4 class="text-secondary">Assine agora nossos Serviços:</h4>

<?php include('./components/Produtos.php'); ?>

<?php include('./components/Footer.php'); ?>

</div>

<?php include('./components/Footer-js.php'); ?>