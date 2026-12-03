$(function () {
  var $form = $('#regForm'), $err = $('#errorBox');

  function clientValidate() {
    var errs = [];
    $form.find('.invalid').removeClass('invalid');
    function need(sel, msg) { if (!$.trim($(sel).val())) { errs.push(msg); $(sel).addClass('invalid'); } }
    need('#fullname', 'Full name is required.');
    need('#email', 'Email is required.');
    if ($('#email').val() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#email').val())) { errs.push('Email is not valid.'); $('#email').addClass('invalid'); }
    need('#phone', 'Phone is required.');
    if ($('#phone').val() && !/^\+?[0-9\s-]{10,15}$/.test($('#phone').val())) { errs.push('Phone must be 10-15 digits.'); $('#phone').addClass('invalid'); }
    need('#dob', 'Date of birth is required.');
    if (!$('input[name=gender]:checked').length) errs.push('Select a gender.');
    need('#course', 'Select a course/position.');
    need('#address', 'Address is required.');
    need('#country', 'Select a country.');
    if (!$('#terms').is(':checked')) errs.push('You must confirm the declaration.');
    return errs;
  }

  function showErrors(list) {
    var $ul = $('<ul>');
    $.each(list, function (_, m) { $('<li>').text(m).appendTo($ul); });
    $err.empty().append($('<strong>').text('Please fix the following:')).append($ul).prop('hidden', false);
    $('html,body').animate({ scrollTop: 0 }, 200);
  }

  $form.on('submit', function (e) {
    e.preventDefault();
    $err.prop('hidden', true);
    var errs = clientValidate();
    if (errs.length) return showErrors(errs);

    var $btn = $('#submitBtn').prop('disabled', true).text('Submitting...');
    $.ajax({ url: 'submit.php', method: 'POST', data: $form.serialize(), dataType: 'json' })
      .done(function (res) {
        if (res.success) renderSummary(res.data);
        else showErrors(res.errors || ['Submission failed.']);
      })
      .fail(function () { showErrors(['Could not reach the server. Make sure PHP is running.']); })
      .always(function () { $btn.prop('disabled', false).text('Submit Application'); });
  });

  function renderSummary(d) {
    var rows = [
      ['Application ID', d.id], ['Submitted On', d.submitted],
      ['Full Name', d.fullname], ['Email', d.email], ['Phone', d.phone],
      ['Date of Birth', d.dob], ['Gender', d.gender], ['Course / Position', d.course],
      ['Address', d.address], ['Country', d.country],
      ['Skills', d.skills.length ? d.skills.join(', ') : '—'],
      ['Statement of Purpose', d.statement || '—']
    ];
    var $t = $('#summaryTable').empty();
    $.each(rows, function (_, r) {
      $('<tr>').append($('<th>').text(r[0])).append($('<td>').text(r[1]).css('white-space', 'pre-wrap')).appendTo($t);
    });
    $('#formView').hide();
    $('#resultView').prop('hidden', false).hide().fadeIn(250);
    $('html,body').scrollTop(0);
  }

  $('#printBtn').on('click', function () { window.print(); });
  $('#newBtn').on('click', function () {
    $form[0].reset(); $form.find('.invalid').removeClass('invalid');
    $('#resultView').hide(); $('#formView').fadeIn(200);
  });
});
