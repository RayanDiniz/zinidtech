<header class="header shadow-sm" id="header">
  <div class="header_toggle">
    <i class='bx bx-menu' id="header-toggle"></i>
  </div>
  <a href="./home" class="nav_logo">
    <img class="" src="./src/assets/ZinidTechHorizontalBranca.png" alt="ZinidTech">
  </a>
  
  <div class="btn-group">
    <div class="header_img">
      <?= strtoupper(substr($_SESSION["nome"], 0, 1)) ?>
    </div>
    <button class="btn dropdown-toggle p-0" id="submenu" data-bs-toggle="dropdown" aria-expanded="false">
      <span class="visually-hidden">Toggle Dropdown</span>
    </button>

    <ul class="dropdown-menu" aria-labelledby="submenu">
      <li>
        <a class="dropdown-item" href="#user">
          <i class="fa fa-user"></i>
          Meu Perfil
        </a>
      </li>
      <li>
        <a class="dropdown-item" href="?sair">
          <i class='fas fa-sign-out-alt'></i>
          Sair
        </a>
      </li>
    </ul>
  </div>
</header>
<div class="l-navbar shadow-sm" id="nav-bar">
  <nav class="nav">
    <div>
     <a href="home" class="nav_logo">
          <img class="" src="./src/assets/ZinidTechHorizontalBranca.png" alt="ZinidTech">
        </a>
      <div class="nav_list">
        <a href="home" class="nav_link actives">
          <i class='fas fa-home nav_icon'></i>
          <span class="nav_name">Home</span>
        </a>

        <?php
        if ($_SESSION["tipo"] == "admin") {
        ?>
          <a href="novo-usuario" class="nav_link">
          <i class='fas fa-users nav_icon'></i>
          <span class="nav_name">Usuários</span>
        </a>
        <?php 
        }
        ?>
        <!--
          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#respostas" aria-expanded="false" aria-controls="respostas">
            <i class='fas fa-comments nav_icon'></i>
            <span class="nav_name">Respostas</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#lsimples" aria-expanded="false" aria-controls="lsimples">
            <i class='bx bx-food-menu nav_icon'></i>
            <span class="nav_name">Lista Simples</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#blacklist" aria-expanded="false" aria-controls="blacklist">
            <i class='bx bx-notepad nav_icon'></i>
            <span class="nav_name">Blacklist</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#reladet" aria-expanded="false" aria-controls="reladet">
            <i class='bx bx-dollar nav_icon'></i>
            <span class="nav_name">Relatório de Transferências</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#rela" aria-expanded="false" aria-controls="rela">
            <i class='bx bx-file nav_icon'></i>
            <span class="nav_name">Relatórios</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#integracao" aria-expanded="false" aria-controls="integracao">
            <i class='bx bx-plug nav_icon'></i>
            <span class="nav_name">Integrações</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#config" aria-expanded="false" aria-controls="config">
            <i class='fas fa-cogs nav_icon'></i>
            <span class="nav_name">Configurações</span>
          </a>

          <a href="" class="nav_link" data-bs-toggle="collapse" data-bs-target="#ajuda" aria-expanded="false" aria-controls="ajuda">
            <i class='bx bx-info-circle nav_icon'></i>
            <span class="nav_name">Ajuda</span>
          </a>-->
      </div>
    </div>
  </nav>
</div>