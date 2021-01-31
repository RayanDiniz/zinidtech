<div class="col shadow p-3 m-5 bg-white rounded-lg">
                <form action="./src/profile.php" method="post">
					<?php if (!empty($_SESSION['login_erro'])) :
						echo "<div class='alert alert-danger'>" . $_SESSION['login_erro'] . "</div>";
						$_SESSION['login_erro'] = '';
					endif; ?>
                    <!--<div class=" input-group input-group-lg">
                        <div class="input-group-prepend">
                            <span class="input-group-text"><i class="fa fa-building" aria-hidden="true"></i></span>
                        </div>
                        <select class="form-control form-control-lg" name="empresa" id="empresa" required>
                            <option selected>Selecione a sua Empresa</option>
                            <option value="1">exemplo 2</option>
                            <option value="1">exemplo 3</option>
                        </select>
                    </div>-->

                    <div class=" input-group input-group-lg mt-3">
                        <div class="input-group-prepend">
                            <span class="input-group-text"><i class="fa fa-user" aria-hidden="true"></i></span>
                        </div>
                        <input type="text" name="usuario" id="" class="form-control" placeholder="Nome do Usuário"
                            aria-describedby="helpId" required />
                    </div>

                    <div class=" input-group input-group-lg mt-3">
                        <div class="input-group-prepend">
                            <span class="input-group-text"><i class="fa fa-key" aria-hidden="true"></i></span>
                        </div>
                        <input type="password" name="senha" id="" class="form-control"
                            placeholder="Senha do Usuário" aria-describedby="helpId" required />
                    </div>

                    <button type="sumit" class="btn btn-primary btn-lg btn-block mt-3">Entrar</button>
                    <hr />
                    <!--<small id="helpId" class="text-muted">Selecione sua empresa e digite o nome de seu usuário e a senha para logar na
                        nuvem.</small>-->
                    <small id="helpId" class="text-muted">Caso tenha esquecido sua senha entre em contato com o Administrativo ou com o <a
                            href="https://linkwhats.app/8a025b">Desenvolvedor</a></small>
                </form>
            </div>