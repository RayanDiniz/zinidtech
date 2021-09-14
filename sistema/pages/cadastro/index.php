<?php $titulo_head = "Cadastro";
include('../../src/components/Header.php');
include('../../src/functions/conect.php');
include('../../src/functions/verifica_login.php'); ?>
<div class="container"> 
	<h1 style="color: #00BFFF">
        <i class="fa fa-cloud fa-1x" aria-hidden="true"></i>
        Nuvem
    </h1>
    <hr />
	<h5>Cadastre sua Empresa Agora</h5>

	<p><a href="../../" >Clique aqui</a> para ir a tela de login e explorar a plataforma.</p>

	<?php include('../../src/components/Cadastro.php'); ?>
	<?php include('../../src/components/Footer.php'); ?>
</div>
<?php include('../../src/components/Footer-js.php'); ?>