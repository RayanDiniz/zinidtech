<?php
if (isset($_GET['msg'])) {
  /*
  $num1 = $_GET['num1'];
  $num2 = $_GET['num2'];
  $num3 = $_GET['num3'];
  $num4 = $_GET['num4'];
  $num5 = $_GET['num5'];
  $num6 = $_GET['num6'];
  */

  $username = "contato@serranoweb.com.br";
  $authenticationToken = "xItIfOqndcjhTSQ__YwbHZgXLksdxpFhtT3I-gdM";
  $destination = '55'. $_GET['num1'];
  $messageText = $_GET['msg'];

  $metodo = "send-sms";

  $data = '[ 
    "messages" => [
      [ 
        "destination" => "'.$num1.'"
      ], 
      [ 
        "destination" => "'.$num2.'" 
      ],
      [
        "destination" => "'.$num3.'"
      ],
      [
        "destination" => "'.$num4.'"
      ],
      [
        "destination" => "'.$num5.'"
      ],
      [
        "destination" => "'.$num6.'"
      ]
    ], 
    "defaultValues" =>  [
      "messageText" => "'.$msg.'" 
    ]
  ]';
  $json = json_encode(["destination" => $destination, "messageText" => $messageText]);
  
  $ch = curl_init();

  curl_setopt($ch, CURLOPT_URL, 'https://api-messaging.wavy.global/v1/' . $metodo);
  curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
  curl_setopt($ch, CURLOPT_POST, 1);
  curl_setopt($ch, CURLOPT_POSTFIELDS, $json);
  
  $headers = array();
  $headers[] = 'Authenticationtoken: xItIfOqndcjhTSQ__YwbHZgXLksdxpFhtT3I-gdM';
  $headers[] = 'Username: contato@serranoweb.com.br';
  $headers[] = 'Content-Type: application/json';
  curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
  
  $result = curl_exec($ch); 
  if (curl_errno($ch)) {
      echo 'Error:' . curl_error($ch);
  }
  curl_close($ch);

  header('Location: ../disparo-simples');
  //var_dump($result);
}
?>