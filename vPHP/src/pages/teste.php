<?php
if ($_SESSION['login'] == true) {
?>


	<header class="navbar navbar-expand-lg navbar-light bg-danger fixed-top shadow">
		<div class="container">
			<a class="navbar-brand" href="./"><img src="./src/assets/ZinidTechHorizontalBranca.png" height="38" alt="ZinidTech"></a>
			<button class="navbar-toggler d-lg-none" type="button" data-bs-toggle="collapse" data-bs-target="#collapsibleNavId" aria-controls="collapsibleNavId" aria-expanded="false" aria-label="Toggle navigation">
				<span class="navbar-toggler-icon">menu</span>
			</button>
			<div class="collapse navbar-collapse justify-content-end" id="collapsibleNavId">
				<ul class="navbar-nav mt-2 mt-lg-0">

					<li class="nav-item dropdown">
						<a class="nav-link dropdown-toggle" href="#" id="dropdownId" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
							<img src="./src/assets/perfil.jpg" width="38" height="38" class="rounded-circle border" alt="user">
						</a>
						<div class="dropdown-menu mt-3 fade" aria-labelledby="dropdownId">
							<a class="dropdown-item" href="#">Meu Perfil</a>
							<a class="dropdown-item" href="#">Sair</a>
						</div>
					</li>
				</ul>
			</div>
		</div>
</header>



<?php
	echo "Login feito";
	echo $_SESSION['login'];
} else {
	echo "fazer login";
}
