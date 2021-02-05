<?php $pdo_verifica = $conexao_pdo->prepare('SELECT * FROM apps ORDER BY id DESC');
$pdo_verifica->execute(); ?>

<div class="row text-center">
<div class="col">

<?php while ($fetch = $pdo_verifica->fetch()) {
$id_app = $fetch['id'];
$title = $fetch['titulo'];
$link = $fetch['link'];
$preco = $fetch['preco'];
$descri = $fetch['descricao'];
$img = $fetch['img']; ?>

    <div class="card d-inline-block m-2" style="width: 16rem;">
    <img class="card-img-top" style="height: 180px" src="<?php echo $img ?>" alt="<?php echo $title ?>">
    <div class="card-body">
        <h5 class="card-title"><?php echo $title ?></h5>
        <p class="card-text"><?php echo $descri ?></p>
        <p class="text-success">R$ <?php echo $preco ?> / mês</p>
        <a href="<?php echo $link ?>" class="btn btn-primary btn-block">Assine Já!</a>
    </div>
    </div>

<?php } ?>
</div>
</div>