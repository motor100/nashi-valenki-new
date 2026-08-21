<?php

use PHPMailer\PHPMailer\PHPMailer;

if (isset($_POST["name"]) &&
   isset($_POST["phone"]) && 
   isset($_POST["checkbox-read"]) && 
   isset($_POST["checkbox-agree"])) {

    $name = htmlspecialchars($_POST["name"]);
    $phone = htmlspecialchars($_POST["phone"]);
    $checkbox_read = $_POST["checkbox-read"];
    $checkbox_agree = $_POST["checkbox-agree"];

    require 'Exception.php';
    require 'PHPMailer.php';
    require 'SMTP.php';
    require 'config.php';

    $mail = new PHPMailer();
    $mail->CharSet = 'UTF-8';

    // Настройки SMTP
    $mail->isSMTP();
    $mail->SMTPAuth = true;
    $mail->SMTPDebug = 0;

    $mail->Host = $Host;
    $mail->Username = $Username;
    $mail->Password = $Password;

    $mail->Port = 465;

    // От кого
    $mail->From = $Username;
    $mail->FromName = $Username;

    // Кому
    $mail->addAddress($To);

    if ($cc) {
      $mail->addCC($cc);
    }

    // Тема письма
    $mail->Subject = 'Сообщение с сайта Наши Валенки';

    $mail->isHTML(true);

    if (strlen($name) >= 3 &&
      strlen($name) <= 50 &&
      strlen($phone) == 18 && 
      $checkbox_read == "on" && 
      $checkbox_agree == "on") {

        // --- БЛОК ЛОГИРОВАНИЯ ДЛЯ РКН ---
        try {
            /**
             * nashi_valenki_backup_feedbacks
             * hotel_miass_backup_feedbacks
             * kafe_pushkin_backup_feedbacks
             * 
             * */
            $rkn_table_name = 'nashi_valenki_backup_feedbacks'; 

            // 1. Настройки подключения к БД (в файле config.php)
            $dsn = "mysql:host=$db_host;dbname=$db_name;charset=$db_charset";
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            
            $pdo = new PDO($dsn, $db_user, $db_pass, $options);

            // 2. Сбор и фильтрация входных данных
            $rkn_name  = isset($_POST['name']) ? trim(strip_tags($_POST['name'])) : 'Не указано';
            $rkn_phone = isset($_POST['phone']) ? trim(strip_tags($_POST['phone'])) : 'Не указан';

            // Безопасный перехват IP-адреса пользователя
            $rkn_ip = '0.0.0.0';
            if (!empty($_SERVER['REMOTE_ADDR'])) {
                $rkn_ip = filter_var($_SERVER['REMOTE_ADDR'], FILTER_VALIDATE_IP) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
            }

            $rkn_created_at = date('Y-m-d H:i:s');

            // 3. Подготовка запроса с динамическим именем таблицы
            $sql = "INSERT INTO {$rkn_table_name} (name, phone, ip, created_at) 
                    VALUES (:name, :phone, :ip, :created_at)";
            $stmt = $pdo->prepare($sql);
            
            $stmt->execute([
                ':name'       => $rkn_name,
                ':phone'      => $rkn_phone,
                ':ip'         => $rkn_ip,
                ':created_at' => $rkn_created_at
            ]);

        } catch (\PDOException $e) {
            // Ошибки будут писаться в свой локальный лог
            $custom_log_path = __DIR__ . '/rkn_db_errors.log';
            $log_message = "[" . date('Y-m-d H:i:s') . "] Ошибка РКН-логирования: " . $e->getMessage() . "\n";
            error_log($log_message, 3, $custom_log_path);
        }
        // --- КОНЕЦ БЛОКА ЛОГИРОВАНИЯ ---

        // Тело письма
        $mail->Body = "Имя: $name<br> Телефон: $phone<br>";
        $mail->AltBody = "Имя: $name\r\n Телефон: $phone\r\n";

        $mail->send();
    }

    $mail->smtpClose();

} else {
    header("Location: /");
    exit;
}

?>