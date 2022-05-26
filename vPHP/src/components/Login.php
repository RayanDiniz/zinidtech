<style>
  html,
  main {
    height: 100%;
  }

  main {
    display: flex;
    align-items: center;
    background-color: #f5f5f5;
  }

</style>
<main class="form-signin text-center">
  <form method="post">
    <a href="./">
      <img class="mb-4" src="./src/assets/logo.png" alt="ZinidTech" width="72">
    </a>
    <h1 class="h3 mb-3 fw-normal">LogOn</h1>
    <?php
    if (!empty($erro_msg)) {
      echo $erro_msg;
    }
    ?>
    <div class="form-floating">
      <input type="email" class="form-control" id="floatingInput" placeholder="name@example.com" name="email">
      <label for="floatingInput">Email address</label>
    </div>
    <div class="form-floating">
      <input type="password" class="form-control" id="floatingPassword" placeholder="Password" name="senha">
      <label for="floatingPassword">Password</label>
    </div>

    <div class="checkbox mb-3">
      <label>
        <input type="checkbox" value="remember-me"> Remember-me | 
      </label>
      <label><a href="redefine-password">Esqueceu sua senha?</a></label>
    </div>
    <button class="w-100 btn btn-lg btn-danger" type="submit" name="acao">Sign in <i class="fas fa-arrow-right-to-bracket"></i></button>
    <p class="mt-3 text-muted">ZinidTech© 2019–2022</p>
  </form>
</main>

  <!--Alerta de Coock-->
  <div id="lawmsg" class="alert alert-info alert-dismissible h6 fade show fixed-bottom m-2 shadow-sm" role="alert">
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close">
      <span aria-hidden="true"></span>
    </button>
    &nbsp; We use cookies on this website to distinguish you from other users. &nbsp; We use this data to enhance your experience and for targeted advertising. &nbsp; By continuing to use this website you consent to our use of cookies. &nbsp; For more information, please see our &nbsp;
    <a href="politica-de-privacidade" target="_blank">Cookie Policy</a>.
  </div>