<?php
include('../../src/components/Header-html.php');
include('../../src/functions/conect.php');
include('../../src/functions/verifica_login.php');
	// Variavél para preencher o erro (se existir)
	$erro = false;

	// Apaga usuários
	if (isset($_GET['del'])) {
		// Delete de cara (sem confirmação)
		$pdo_insere = $conexao_pdo->prepare('DELETE FROM usuarios WHERE id=?');
		$pdo_insere->execute(array((int)$_GET['del']));

		// Redireciona para o index.php
		header('location: ./');
	}

	// Verifica se algo foi postado para publicar ou editar
	if (isset($_POST) && !empty($_POST)) {
		// Cria as variáveis
		foreach ($_POST as $chave => $valor) {
			$$chave = $valor;

			// Verifica se existe algum campo em branco
			if (empty($valor)) {
				// Preenche o erro
				$erro = 'Existem campos em branco.';
			}
		}

		// Verifica se as variáveis foram configuradas
		if (empty($form_usuario) || empty($form_senha) || empty($form_nome)) {
			$erro = 'Existem campos em branco.';
		}

		// Verifica se o usuário existe
		$pdo_verifica = $conexao_pdo->prepare('SELECT * FROM usuarios WHERE usuario = ?');
		$pdo_verifica->execute(array($form_usuario));

		// Captura os dados da linha
		$user_id = $pdo_verifica->fetch();
		$user_id = $user_id['id'];

		// Verifica se tem algum erro
		if (!$erro) {
			// Se o usuário existir, atualiza
			if (!empty($user_id)) {
				$pdo_insere = $conexao_pdo->prepare('UPDATE usuarios SET usuario=?, senha=?, nome=? WHERE id=?');
				$pdo_insere->execute(array($form_usuario,  crypt($form_senha), $form_nome, $user_id));

				// Se o usuário não existir, cadastra novo
			} else {
				$pdo_insere = $conexao_pdo->prepare('INSERT INTO usuarios (usuario, senha, nome) VALUES (?, ?, ?)');
				$pdo_insere->execute(array($form_usuario, crypt($form_senha), $form_nome));
			}
		}
	}
?>
	<div class="container">
		<h3>Cadastre sua Empresa</h3>

		<p>Para editar, apenas digite o nome de usuário que deseja editar e altere os outros campos.</p>
		<p><a href="../../" >Clique aqui</a> para ir a tela de login e testar o novo usuário.</p>

		<form action="" method="post">
			<div class="form-row form-group">
				<div class="col">
					<label>Usuário</label>
					<div class="input-group flex-nowrap">
						<span class="input-group-text" id="addon-wrapping">@</span>
						<input type="text" class="form-control" placeholder="Usuário" name="form_usuario" required>
					</div>
				</div>
				<div class="col-7">
					<label>Senha do Usuário</label>
					<input type="password" class="form-control" placeholder="Senha" name="form_senha" required>
				</div>
			</div>

			<label>Nome Completo do Usuário</label>
			<div class="input-group mb-3">
				<span class="input-group-text" id="inputGroup-sizing-default"><i class="fas fa-user"></i></span>
				<input type="text" class="form-control" aria-label="Sizing example input" aria-describedby="inputGroup-sizing-default" placeholder="Nome" name="form_nome" required>
			</div>
	
			<?php if (!empty($erro)) : ?>
				<div class="alert alert-danger" role="alert">
					<strong>Atenção!</strong><?php echo $erro; ?>
				</div>
			<?php endif; ?>

			<div class="btn-group">
				<button type="submit" class="btn btn-primary">Cadastrar</button>
			</div>
		</form>
	</div>
<?php include('../../src/components/Footer-html.php'); ?>