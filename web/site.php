<!DOCTYPE html>
<html lang="pt-br">

<head>
  <title>ZinidTech</title>
  <meta charset="utf-8">
  <meta http-equiv="X-UA-Compatible" content="ie=edge">
  <meta name="keywords" content="Zinid, tech, zinidtech, tecnologia, hospedagem, servidores, sistemas, sistema, programação, desenvolvimento">
  <meta name="description" content="A ZinidTech é uma empresa com foco no mercado de tecnologia da informação. Ajudamos outras empresas a se desenvolverem no mundo digital.">
  <!--meta og-->
  <meta property="og:title" content="ZinidTech" />
  <meta property="og:description" content="A ZinidTech é uma empresa com foco no mercado de tecnologia da informação. Ajudamos outras empresas a se desenvolverem no mundo digital.">
  <meta property="og:url" content="https://zinidtech.com.br/" />
  <meta property="og:image" content="./src/assets/logo.png" />
  <meta property="og:type" content="website" />
  
  <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
  <link rel="stylesheet" href="https://use.fontawesome.com/releases/v5.8.2/css/all.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/boxicons@latest/css/boxicons.min.css">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="shortcut icon" href="./src/assets/logo.png" type="image/x-icon">
</head>

<body>
  <header class="navbar navbar-expand-lg navbar-light bg-light">
    <div class="container-fluid">
      <a href="./" class="navbar-brand">
        <img src="./src/assets/ZinidTechHorizontal.png" height="60" alt="ZinidTech">
      </a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarSupportedContent">
        <!-- Nav tabs -->
        <ul class="navbar-nav nav nav-tabs me-auto mb-2 mb-lg-0" id="myTab" role="tablist">
          <li class="nav-item" role="presentation">
            <a class="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#home" type="button" role="tab" aria-controls="home" aria-selected="true"><i class="fas fa-home"></i></a>
          </li>
          <li class="nav-item" role="presentation">
            <a class="nav-link" id="hosp-tab" data-bs-toggle="tab" data-bs-target="#hosp" type="button" role="tab" aria-controls="hosp" aria-selected="true">Hospedagens</a>
          </li>
          <li class="nav-item" role="presentation">
            <a class="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#prog" type="button" role="tab" aria-controls="prog" aria-selected="false">Programação</a>
          </li>
          <li class="nav-item" role="presentation">
            <a class="nav-link" id="messages-tab" data-bs-toggle="tab" data-bs-target="#sist" type="button" role="tab" aria-controls="sist" aria-selected="false">Sistemas Prontos</a>
          </li>
        </ul>
        <form class="d-flex">
          <input class="form-control me-2" type="search" placeholder="Pesquisar" aria-label="Pesquisar">
          <button class="btn btn-outline-danger" type="submit"><i class="fab fa-sistrix"></i></button>
          <a href="login" class="btn btn-outline-danger form-control mx-2 p-1">Login <i class="fas fa-arrow-right"></i></a>
        </form>

      </div>
    </div>
  </header>

  <!-- Tab panes - Paginas -->
  <div class="tab-content">
    <!--INICIO-->
    <div class="tab-pane active" id="home" role="tabpanel" aria-labelledby="home-tab">
      <div id="sld" class="carousel slide" data-bs-ride="carousel">
        <ol class="carousel-indicators">
          <li data-bs-target="#sld" data-bs-slide-to="0" class="active"></li>
          <li data-bs-target="#sld" data-bs-slide-to="1"></li>
          <li data-bs-target="#sld" data-bs-slide-to="2"></li>
        </ol>
        <div class="carousel-inner text-center" role="listbox">
          <div class="carousel-item active">
            <img src="./src/assets/HospedagemBanner.png" class="w-75" alt="First slide">
          </div>
          <div class="carousel-item">
            <img src="./src/assets/login-illustration.jpg" class="w-75" alt="Second slide">
          </div>
          <div class="carousel-item">
            <img src="./src/assets/home-illustration.jpg" class="w-75" alt="Third slide">
          </div>
        </div>
        <button class="carousel-control-prev" type="button" data-bs-target="#sld" data-bs-slide="prev">
          <span class="carousel-control-prev-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Previous</span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#sld" data-bs-slide="next">
          <span class="carousel-control-next-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Next</span>
        </button>
      </div>
    </div>
    <!--PLANOS DE HOSPEDAGENS-->
    <div class="tab-pane fade p-3" id="hosp" role="tabpanel" aria-labelledby="hosp-tab">
      <div class="container py-3">
        <header>
          <div class="pricing-header p-3 pb-md-4 mx-auto text-center">
            <h1 class="display-4 fw-normal">Planos de Hospedagens</h1>
            <p class="fs-5 text-muted">Adquira os melhores planos de hospedagem para o seu projeto. Faça sua empresa crescer junto com a equipe zinid utilizando as melhores tecnologias disponíveis no mercado.</p>
          </div>
        </header>
        <main>
          <div class="row row-cols-1 row-cols-md-3 mb-3 text-center">
            <div class="col">
              <div class="card mb-4 rounded-3 shadow-sm">
                <div class="card-header py-3">
                  <h4 class="my-0 fw-normal">Start</h4>
                </div>
                <div class="card-body">
                  <h1 class="card-title pricing-card-title">R$ 100,00<small class="text-muted fw-light">/mês</small></h1>
                  <ul class="list-unstyled mt-3 mb-4">
                    <li>Hospedagem Compartilhada</li>
                    <li>10 GB de Armazenamento</li>
                    <li>Contas de Emails</li>
                    <li>Ajuda e Suporte 24h</li>
                  </ul>
                  <button type="button" class="w-100 btn btn-lg btn-outline-danger">Contrate</button>
                </div>
              </div>
            </div>
            <div class="col">
              <div class="card mb-4 rounded-3 shadow-sm">
                <div class="card-header py-3">
                  <h4 class="my-0 fw-normal">Pro</h4>
                </div>
                <div class="card-body">
                  <h1 class="card-title pricing-card-title">R$ 200,00<small class="text-muted fw-light">/mês</small></h1>
                  <ul class="list-unstyled mt-3 mb-4">
                    <li>Servidor Privado - VPS</li>
                    <li>160 GB de Armazenamento SSD</li>
                    <li>3 Core CPU e 4GB RAM DDR4 </li>
                    <li>Ajuda e Suporte 24h</li>
                  </ul>
                  <button type="button" class="w-100 btn btn-lg btn-danger">Melhor Oferta!</button>
                </div>
              </div>
            </div>
            <div class="col">
              <div class="card mb-4 rounded-3 shadow-sm border-danger">
                <div class="card-header py-3 text-white bg-danger border-danger">
                  <h4 class="my-0 fw-normal">Enterprise</h4>
                </div>
                <div class="card-body">
                  <h1 class="card-title pricing-card-title">R$ 300,00<small class="text-muted fw-light">/mês</small></h1>
                  <ul class="list-unstyled mt-3 mb-4">
                    <li>Nuvem AWS</li>
                    <li>Seus projetos na aws</li>
                    <li>Velocidade da aws</li>
                    <li>Ajuda e Suporte 24h</li>
                  </ul>
                  <button type="button" class="w-100 btn btn-lg btn-danger">Contrate</button>
                </div>
              </div>
            </div>
          </div>

          <h2 class="display-6 text-center mb-4">Compare os planos</h2>

          <div class="table-responsive">
            <table class="table text-center">
              <thead>
                <tr>
                  <th style="width: 34%;"></th>
                  <th style="width: 22%;">Start</th>
                  <th style="width: 22%;">Pro</th>
                  <th style="width: 22%;">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" class="text-start">Public</th>
                  <td><i class="fas fa-check"></i></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Private</th>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
              </tbody>

              <tbody>
                <tr>
                  <th scope="row" class="text-start">Permissions</th>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Sharing</th>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Unlimited members</th>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Extra security</th>
                  <td></td>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
    <!--PLANOS DE EQUIPES DE PROGRAMAÇÃO-->
    <div class="tab-pane fade p-3" id="prog" role="tabpanel" aria-labelledby="profile-tab">
      <div class="container py-3">
        <header>
          <div class="pricing-header p-3 pb-md-4 mx-auto text-center">
            <h1 class="display-4 fw-normal">Planos de Programação</h1>
            <p class="fs-5 text-muted">Contrate uma equipe para construir, aprimorar e otimizar seus projetos. Faça sua empresa crescer junto com nossa equipe zinid utilizando as melhores tecnologias e estratégias disponíveis no mercado.</p>
          </div>
        </header>
        <main>
          <div class="row row-cols-1 row-cols-md-3 mb-3 text-center">
            <div class="col">
              <div class="card mb-4 rounded-3 shadow-sm">
                <div class="card-header py-3">
                  <h4 class="my-0 fw-normal">Programador</h4>
                </div>
                <div class="card-body">
                  <h1 class="card-title pricing-card-title">R$ 1.200,00<small class="text-muted fw-light">/mês</small></h1>
                  <ul class="list-unstyled mt-3 mb-4">
                    <li>1 Colaborador</li>
                    <li>2 horas por dia</li>
                    <li>Suporte 24h</li>
                    <li>Ajuda por email</li>
                  </ul>
                  <button type="button" class="w-100 btn btn-lg btn-outline-danger">Contrate</button>
                </div>
              </div>
            </div>
            <div class="col">
              <div class="card mb-4 rounded-3 shadow-sm border-danger">
                <div class="card-header py-3 text-white bg-danger border-danger">
                  <h4 class="my-0 fw-normal">Equipe Básica</h4>
                </div>
                <div class="card-body">
                  <h1 class="card-title pricing-card-title">R$ 5.000,00<small class="text-muted fw-light">/mês</small></h1>
                  <ul class="list-unstyled mt-3 mb-4">
                    <li>3 Colaboradores</li>
                    <li>5 horas por dia</li>
                    <li>Front-end, Back-end e Desing</li>
                    <li>Ajuda por email</li>
                  </ul>
                  <button type="button" class="w-100 btn btn-lg btn-danger">Contrate</button>
                </div>
              </div>
            </div>
            <div class="col">
              <div class="card mb-4 rounded-3 shadow-sm">
                <div class="card-header py-3">
                  <h4 class="my-0 fw-normal">Equipe Empresa</h4>
                </div>
                <div class="card-body">
                  <h1 class="card-title pricing-card-title">R$ 20.000,00<small class="text-muted fw-light">/mês</small></h1>
                  <ul class="list-unstyled mt-3 mb-4">
                    <li>5 Colaboradores</li>
                    <li>10 horas por dia</li>
                    <li>Suporte 24h</li>
                    <li>Ajuda por email</li>
                  </ul>
                  <button type="button" class="w-100 btn btn-lg btn-danger">Contrate</button>
                </div>
              </div>
            </div>
          </div>

          <h2 class="display-6 text-center mb-4">Compare os planos</h2>

          <div class="table-responsive">
            <table class="table text-center">
              <thead>
                <tr>
                  <th style="width: 34%;"></th>
                  <th style="width: 22%;">Start</th>
                  <th style="width: 22%;">Pro</th>
                  <th style="width: 22%;">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" class="text-start">Public</th>
                  <td><i class="fas fa-check"></i></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Private</th>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
              </tbody>

              <tbody>
                <tr>
                  <th scope="row" class="text-start">Permissions</th>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Sharing</th>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Unlimited members</th>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
                <tr>
                  <th scope="row" class="text-start">Extra security</th>
                  <td></td>
                  <td></td>
                  <td><svg class="bi" width="24" height="24">
                      <use xlink:href="#check"></use>
                    </svg></td>
                </tr>
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
    <!--SISITEMAS PRONTOS-->
    <div class="tab-pane fade p-3" id="sist" role="tabpanel" aria-labelledby="messages-tab">
      <div class="container py-3">
        <header>
          <div class="pricing-header p-3 pb-md-4 mx-auto text-center">
            <h1 class="display-4 fw-normal">Compre Sistemas Pronto</h1>
            <p class="fs-5 text-muted">Em breve sistemas prontos para otimizar sua empresa.</p>
          </div>
        </header>
      </div>
    </div>
  </div>

  <div class="container-fluid px-5">
    <footer class="row row-cols-3 py-5 my-5 border-top">
      <div class="col">
        <a href="./" class="d-flex align-items-center mb-3 link-dark text-decoration-none">
          <img src="./src/assets/ZinidTechHorizontal.png" class="bi me-2" height="50">
        </a>
        <label class="text-muted">© 2019-2022</label>

      </div>
      <div class="col">
        <h5>Contatos</h5>
        <ul class="nav flex-column">
          <li class="nav-item mb-2"><a href="mailto:suporte@zinidtech.com.br" class="nav-link p-0 text-muted"><i class="fas fa-envelope"></i> E-mail</a></li>
          <li class="nav-item mb-2"><a href="precos" class="nav-link p-0 text-muted"><i class="fas fa-tag"></i> Produtos</a></li>
          <li class="nav-item mb-2"><a href="faqs" class="nav-link p-0 text-muted"><i class="fas fa-question"></i> FAQs</a></li>
          <li class="nav-item mb-2"><a href="sobre" class="nav-link p-0 text-muted"><i class="fas fa-info"></i> Sobre</a></li>
        </ul>
      </div>
      <div class="col">
        <h5>Redes Sociais</h5>
        <ul class="nav flex-column">
          <!--<li class="nav-item mb-2"><a href="#" class="nav-link p-0 text-muted"><i class="fab fa-twitter-square fx-2"></i> Twitter</a></li>
          <li class="nav-item mb-2"><a href="#" class="nav-link p-0 text-muted"><i class="fab fa-facebook-square"></i> Facebook</a></li-->
          <li class="nav-item mb-2"><a href="https://api.whatsapp.com/send?phone=5598988922002&text=Gostaria de mais informações sobre a ZinidTech." target="_blank" class="nav-link p-0 text-muted"><i class="fab fa-whatsapp"></i> WhatsApp</a></li>
          <li class="nav-item mb-2"><a href="https://www.instagram.com/zinidtech/" target="_blank" class="nav-link p-0 text-muted"><i class="fab fa-instagram"></i> Instagram</a></li>
        </ul>
      </div>
    </footer>
    <div class="d-flex justify-content-center py-4 border-top">
      <p class="text-center text-muted">ZinidTech.com.br © 2022 Company, Inc. All rights reserved.</p>
    </div>
  </div>