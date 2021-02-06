<?php $titulo_head = 'Bem-vindo ao Nuvem.Space - O lugar certo para sua empresa.';
include('./src/components/Header.php');

include('./src/functions/conect.php');
include('./src/functions/verifica_login.php');
include('./src/functions/variavel_aviso.php'); ?>

<div class="container">
<div class="row">
<div class="col m-5 text-secondary align-baseline">

<h1 style="color: #00BFFF">
<i class="fa fa-cloud fa-1x" aria-hidden="true"></i>
Nuvem
</h1>

<h4>A Nuvem.space ajuda sua empresa com aplicações que facilitam seu dia a dia de trabalho.</h4>

<hr />
<p>Faça o cadastro da sua empresa gratuitamente e assine apenas as aplicações que você precisar.</p>

<button type="button" class="btn btn-success btn-block" data-toggle="modal" data-target="#exampleModal">
Cadastrar Empresa
</button>

<!-- Modal -->
<?php
$Titulo_modal = "Cadastro de Empresa";
$Componente = "Cadastro.php";

include('./src/components/Modal.php'); ?>

<!--Fim Modal-->
</div>
<div class="col">


<?php include('./src/components/Login.php'); ?>


</div>
</div>


<?php include('./src/components/Produtos.php'); ?>


<?php include('./src/components/Footer.php'); ?>

</div>


<?php include('./src/components/Footer-js.php'); ?>