<?php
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