<?php
include('./functions/conect.php');
include('./functions/verifica_login.php');
include('./functions/redirect.php');
$empresauser = $_SESSION['nome_usuario'];
$titulo_head = "Bem vindo a Nuvem ". $empresauser;
include('./components/Header-html.php');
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

        <div class="col-12">
            <h4 class="text-secondary">Aplicativos Contratados:</h4>
            <?php echo $AVISO ?>
            <hr />
        </div>

        <div class="col-12">
            <h4 class="text-secondary">Assine agora nossos planos:</h4>
            <div class="row text-center m-1">
                <div class="col m-2">
                    <ul class="d-inline">
<?php
$pdo_verifica = $conexao_pdo->prepare('SELECT * FROM apps ORDER BY id DESC');
$pdo_verifica->execute();
while ($fetch = $pdo_verifica->fetch()) {
    $id_app = $fetch['id'];
    $title = $fetch['titulo'];
    $link = $fetch['link'];
    $preco = $fetch['preco'];
    $descri = $fetch['descricao'];
    $img = $fetch['img'];
?>
                        <li class="d-inline-block m-2">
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
          <hr />
        </div>

        <div class="col-12 text-center text-muted mb-0 mt-3">
            <p>Desenvolvido por RayanDiniz &copy;</p>
        </div>   
    </div>
</div>   
<?php include('./components/Footer-html.php'); ?>