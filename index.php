<?php 
include("src/functions/conect.php");


$pdo_verifica = $conexao_pdo->prepare('SELECT * FROM apps ORDER BY id DESC');
$pdo_verifica->execute();
?>
<!doctype html>
<html lang="pt-br">

<head>
  <title>Nuvem</title>
  <!-- Required meta tags -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">

  <!-- Bootstrap CSS -->
  <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.3.1/css/bootstrap.min.css"
    integrity="sha384-ggOyR0iXCbMQv3Xipma34MD+dH/1fQ784/j6cY/iJTQUOhcWr7x9JvoRxT2MZw1T" crossorigin="anonymous">
  <link rel="stylesheet" href="https://use.fontawesome.com/releases/v5.1.1/css/all.css" integrity="sha384-O8whS3fhG2OnA5Kas0Y9l3cfpmYjapjI0E4theH4iuMD+pLhbf6JI0jIMfYcK3yZ" crossorigin="anonymous">
</head>

<body>
  <div class="container-fluide p-5">
    <div class="row">
      <div class="col m-5 text-secondary align-baseline">
        <h1 style="color: #00BFFF">
          <!--<i class="fas fa-angle-double-right fa-2x"></i>-->
          <i class="fa fa-cloud fa-1x" aria-hidden="true"></i>
          Nuvem
        </h1>
        <h4>A Nuvem.space ajuda sua empresa com aplicações que facilitam seu dia a dia de trabalho.
        </h4>
        <hr />
        <!--<p>Faça o cadastro da sua empresa gratuitamente e assine apenas as aplicações que você precisar.</p>
        <a class="btn btn-success btn-lg btn-block" disable href="cadastro.html" role="button">Cadastrar Empresa</a>-->
      </div>
    </div>
    <div class="row">
      <div class="col">
        <?php
while ($fetch = $pdo_verifica->fetch()) {
				$id_app = $fetch['id'];
        $title = $fetch['titulo'];
        $link = $fetch['link'];
        $preco = $fetch['preco'];
        $descri = $fetch['descricao'];
        $img = $fetch['img'];
/*
VARIAVÉS
<?php echo $link ?>
        <?php echo $img ?>
        <?php echo $title ?>
        <?php echo $descri ?>
        <?php echo $preco ?>
        */
        ?>
        <ul class="d-inline">
          <li class="d-inline-block m-4">

            <div class="card" style="width: 18rem;">
              <img class="card-img-top" style="height: 180px" src="<?php echo $img ?>" alt="<?php echo $title ?>">
              <div class="card-body">
                <h5 class="card-title"><?php echo $title ?></h5>
                <p class="card-text"><?php echo $descri ?></p>

                <p class="text-success">R$ <?php echo $preco ?> / mês</p>
                <a href="<?php echo $link ?>" class="btn btn-primary">Assine Já!</a>
              </div>
            </div>
          </li>
        </ul>
        <?php
}
?>

      </div>
    </div>
    <div class="row text-center text-muted mb-0 mt-3">
      <div class="col">
        <hr>
        <p>Desenvolvido por RayanDiniz &copy;</p>
      </div>
    </div>
  </div>
  <!--Optional JavaScript -->
  <!-- jQuery first, then Popper.js, then Bootstrap JS -->
  <script src="https://code.jquery.com/jquery-3.3.1.slim.min.js"
    integrity="sha384-q8i/X+965DzO0rT7abK41JStQIAqVgRVzpbzo5smXKp4YfRvH+8abtTE1Pi6jizo" crossorigin="anonymous">
  </script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/popper.js/1.14.7/umd/popper.min.js"
    integrity="sha384-UO2eT0CpHqdSJQ6hJty5KVphtPhzWj9WO1clHTMGa3JDZwrnQq4sF86dIHNDz0W1" crossorigin="anonymous">
  </script>
  <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.3.1/js/bootstrap.min.js"
    integrity="sha384-JjSmVgyd0p3pXB1rRibZUAYoIIy6OrQ6VrjIEaFf/nJGzIxFDsf4x0xIM+B07jRM" crossorigin="anonymous">
  </script>
</body>

</html>