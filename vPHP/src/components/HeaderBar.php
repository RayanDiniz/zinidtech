<header class="header shadow-sm" id="header">
  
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

    <ul class="dropdown-menu mt-3 fade" aria-labelledby="submenu">
      <li>
        <a class="dropdown-item" href="meu-perfil">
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