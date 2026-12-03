<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'errors' => ['POST required.']]);
    exit;
}

function clean($v) { return trim(strip_tags((string)($v ?? ''))); }

$fullname  = clean($_POST['fullname'] ?? '');
$email     = clean($_POST['email'] ?? '');
$phone     = clean($_POST['phone'] ?? '');
$dob       = clean($_POST['dob'] ?? '');
$gender    = clean($_POST['gender'] ?? '');
$course    = clean($_POST['course'] ?? '');
$address   = clean($_POST['address'] ?? '');
$country   = clean($_POST['country'] ?? '');
$statement = mb_substr(clean($_POST['statement'] ?? ''), 0, 500);
$skills    = array_map('clean', is_array($_POST['skills'] ?? null) ? $_POST['skills'] : []);

$errors = [];
if ($fullname === '' || mb_strlen($fullname) > 100) $errors[] = 'Full name is required (max 100 chars).';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'A valid email is required.';
if (!preg_match('/^\+?[0-9\s-]{10,15}$/', $phone)) $errors[] = 'Phone must be 10-15 digits.';
$d = DateTime::createFromFormat('Y-m-d', $dob);
if (!$d || $d->format('Y-m-d') !== $dob) $errors[] = 'A valid date of birth is required.';
elseif ($d > new DateTime()) $errors[] = 'Date of birth cannot be in the future.';
if (!in_array($gender, ['Female', 'Male', 'Other'], true)) $errors[] = 'Select a gender.';
if ($course === '') $errors[] = 'Select a course/position.';
if ($address === '') $errors[] = 'Address is required.';
if ($country === '') $errors[] = 'Select a country.';
if (($_POST['terms'] ?? '') !== '1') $errors[] = 'You must confirm the declaration.';

if ($errors) {
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

echo json_encode([
    'success' => true,
    'data' => [
        'id'        => 'APP-' . date('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5)),
        'submitted' => date('d M Y, h:i A T'),
        'fullname'  => $fullname, 'email' => $email, 'phone' => $phone,
        'dob'       => $d->format('d M Y'), 'gender' => $gender, 'course' => $course,
        'address'   => $address, 'country' => $country,
        'skills'    => array_values($skills), 'statement' => $statement,
    ],
]);
