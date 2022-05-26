<?php
if (isset($_SESSION['login'])) {
  include("./src/components/HeaderBar.php");
} else {
?>
  <header class="navbar navbar-expand-lg navbar-light bg-light fixed-top shadow-sm">
    <div class="container-fluid">
      <a href="./" class="navbar-brand">
        <img src="./src/assets/ZinidTechHorizontal.png" height="60" alt="ZinidTech">
      </a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse justify-content-end" id="navbarSupportedContent">
        <form class="d-flex">
          <input class="form-control me-2" type="search" placeholder="Pesquisar" aria-label="Pesquisar">
          <button class="btn btn-outline-danger" type="submit"><i class="fab fa-sistrix"></i></button>
          <a href="./" class="btn btn-outline-danger form-control mx-2 p-1">Login <i class="fas fa-arrow-right"></i></a>
        </form>

      </div>
    </div>
  </header>
<?php
}
?>

<main class="my-5 p-5" id="politicaPrivacidade">
  <div class="col m-3 bg-body rounded shadow-sm my-2 p-4">
    <h1>Política Privacidade</h1>
    <P>
      A sua privacidade é importante para nós. É política do ZinidTech.com.br respeitar a sua privacidade em relação a qualquer informação sua que possamos coletar no site ZinidTech.com.br, e outros sites que possuímos e operamos.
    </P>
    <p>
      Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Fazemo-lo por meios justos e legais, com o seu conhecimento e consentimento. Também informamos por que estamos coletando e como será usado.
    </p>
    <p>
      Apenas retemos as informações coletadas pelo tempo necessário para fornecer o serviço solicitado. Quando armazenamos dados, protegemos dentro de meios comercialmente aceitáveis ​​para evitar perdas e roubos, bem como acesso, divulgação, cópia, uso ou modificação não autorizados.
    </p>
    <p>
      Não compartilhamos informações de identificação pessoal publicamente ou com terceiros, exceto quando exigido por lei.
    </p>
    <p>
      O nosso site pode ter links para sites externos que não são operados por nós. Esteja ciente de que não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade por suas respectivas políticas de privacidade.
    </p>
    <p>
      Você é livre para recusar a nossa solicitação de informações pessoais, entendendo que talvez não possamos fornecer alguns dos serviços desejados.
    </p>
    <p>
      O uso continuado de nosso site será considerado como aceitação de nossas práticas em torno de privacidade e informações pessoais. Se você tiver alguma dúvida sobre como lidamos com dados do usuário e informações pessoais, entre em contato conosco.
    </p>
  </div>
</main>