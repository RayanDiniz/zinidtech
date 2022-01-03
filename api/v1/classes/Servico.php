<?php
class Servico {
    public function mostrar() {
        $con = new PDO('mysql: host=localhost; dbname=zinid', 'rdiniz', '123');

        $sql = "SELECT * FROM servicos ORDER BY id ASC";
        $sql = $con->prepare($sql);
        $sql->execute();

        $resultados = array();

        while($row = $sql->fetch(PDO::FETCH_ASSOC)) {
            $resultados[] = $row;
        }
        if (!$resultados) {
            throw new Exception("Nenhum serviço ainda");
        }
        return $resultados;
    }
}