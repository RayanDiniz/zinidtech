<form action="./src/functions/usuario_config.php" method="post">

<label>Empresa: </label>
<small id="helpId" class="text-muted">Ex.: Restaurante da Tia ME</small>
<div class="input-group mb-3">
<div class="input-group-prepend">
<span class="input-group-text"><i class="fas fa-building"></i></span>
</div>
<input type="text" class="form-control" placeholder="Nome da Empresa Completo" name="form_nome" required/>
</div>

<label>Usuário: </label>
<small id="helpId" class="text-muted">Ex.: restaurantedatia</small>
<div class="input-group mb-3">
<div class="input-group-prepend">
<span class="input-group-text"><i class="fas fa-at" aria-hidden="true"></i></span>
</div>
<input type="text" class="form-control" placeholder="Usuário" name="form_usuario" required/>
</div>

<label>Senha: </label>
<small id="helpId" class="text-muted">Crie uma senha.</small>
<div class="input-group mb-3">
<div class="input-group-prepend">
<span class="input-group-text"><i class="fas fa-key" aria-hidden="true"></i></span>
</div>
<input type="password" class="form-control" placeholder="Senha" name="form_senha" required/>
</div>

<?php if (!empty($erro)) : ?>
<div class="alert alert-danger" role="alert">
<strong>Atenção!</strong><?php echo $erro; ?>
</div>
<?php endif; ?>

<button type="submit" class="btn btn-primary btn-block btn-lg">Cadastrar</button>

</form>