<form action="./src/profile.php" method="post" class="shadow p-3 m-3 bg-white rounded-lg">
    <?php if (!empty($_SESSION['login_erro'])) :
        echo "<div class='alert alert-danger'>" . $_SESSION['login_erro'] . "</div>";
        $_SESSION['login_erro'] = '';
    endif; ?>
    <div class=" input-group input-group-lg mt-3">
        <div class="input-group-prepend">
            <span class="input-group-text"><i class="fa fa-user" aria-hidden="true"></i></span>
        </div>
        <input type="text" name="usuario" class="form-control" placeholder="Usuário da Empresa"
        aria-describedby="helpId" required />
    </div>
    <div class=" input-group input-group-lg mt-3">
        <div class="input-group-prepend">
            <span class="input-group-text"><i class="fa fa-key" aria-hidden="true"></i></span>
        </div>
            <input type="password" name="senha" class="form-control" placeholder="Senha"
            aria-describedby="helpId" required />
    </div>
    <button type="sumit" class="btn btn-primary btn-lg btn-block mt-3">Entrar</button>
    <hr />
    <small id="helpId" class="text-muted">Caso tenha esquecido sua senha entre em contato com o <a href="https://linkwhats.app/8a025b">Desenvolvedor</a></small>
</form>
