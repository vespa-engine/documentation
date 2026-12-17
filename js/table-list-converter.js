/* Table to list converter wit JQuery */

function scrollToAnchor(hash) {
  if (hash) {
    setTimeout(() => {
      // Look up the id directly: as a jQuery selector, ids like "itemRawScore(label)" are a syntax error
      const $target = $(document.getElementById(decodeURIComponent(hash.slice(1))));
      if ($target.length) {
        // scrollIntoView respects scroll-margin-top, which keeps the target clear of the sticky navbar
        $target[0].scrollIntoView();
      }
    }, 0);
  }
}

$(window).on('load', function() {
  const anchor = window.location.hash;
  let $table = $('#rank-feature-table');
  let $list = $('<ul id="feature-list"></ul>');

  // Only the table's own rows: descriptions may contain nested tables
  $table.find('tr').filter(function() {
    return $(this).closest('table').is($table);
  }).each(function() {
    let $row = $(this);

    // Check if it's a section heading (h3 inside td)
    if ($row.find('td[colspan="3"] h3').length > 0) {
      let headingText = $row.find('h3').text().trim();
      let headingId = $row.find('h3').attr('id') || '';
      $list.append('<h3 style="list-style: none; margin-top: 1em;"' + (headingId ? ' id="' + headingId + '"' : '') + '>' + headingText + '</h3>');
      return;
    }

    // Skip column headers
    if ($row.hasClass('trx') || $row.children('th').length > 0) {
      return;
    }

    let $tds = $row.children('td');
    if ($tds.length >= 3) {
      let featureName = $tds.eq(0).text().trim();
      let featureId = $tds.eq(0).attr('id');
      let defaultValue = $tds.eq(1).text().trim();
      let description = $tds.eq(2).html().trim(); // Keep inner HTML

      let $li = $('<li style="margin-left: 1em"></li>');
      // Keep an anchor id set on the name cell, so links to it still work
      if (featureId) {
        $li.attr('id', featureId);
      }
      $li.append($('<strong></strong>').text(featureName));
      $li.append('<div>Default: ' + defaultValue + '</div>');
      $li.append('<div> ' + description + '</div>');

      $list.append($li);
    }
    else{
      $list.append('<div>' + $tds.html() + '</div>');
    }
  });

  $table.replaceWith($list);
  scrollToAnchor(anchor);
});

/* Natve Ranking Tables */
$(window).on('load', function() {
  const anchor = window.location.hash;
  let $table = $('#nativerank-variables-table');
  let $list = $('<ul id="variable-list"></ul>');

  $table.find('tbody tr').each(function() {
    let $row = $(this);
    let $tds = $row.find('td');

    if ($tds.length >= 2) {
      let variable = $tds.eq(0).html().trim(); // Keep HTML (e.g., <em>, <sub>)
      let description = $tds.eq(1).html().trim(); // Keep inner HTML

      let $li = $('<li style="margin-bottom: 1em;"></li>');
      $li.append('<strong>' + variable + '</strong>');
      $li.append('<div>' + description + '</div>');

      $list.append($li);
    }
  });
  $table.replaceWith($list);
  scrollToAnchor(anchor);
  });
  
  $(window).on('load', function() {
    const anchor = window.location.hash;
    let $table = $('#native-rank-parameters-table');
    let $list = $('<ul id="native-rank-parameters-list"></ul>');
  
    $table.find('tbody tr').each(function() {
      let $row = $(this);
      let $tds = $row.find('td');
  
      // Skip rows that span all columns (e.g., deprecated notice)
      if ($tds.length === 1 && $tds.attr('colspan') === '4') {
        let noticeHtml = $tds.html().trim();
        let $li = $('<li style="list-style: none; margin: 1em 0; color: red;"></li>');
        $li.html(noticeHtml);
        $list.append($li);
        return;
      }
  
      if ($tds.length >= 4) {
        let feature = $tds.eq(0).html().trim();       // Feature name (keep HTML)
        let parameter = $tds.eq(1).html().trim();     // Parameter (keep HTML)
        let defaultValue = $tds.eq(2).text().trim();  // Default (plain text)
        let description = $tds.eq(3).html().trim();   // Description (keep HTML)
  
        let $li = $('<li style="margin-bottom: 1em;"></li>');
        $li.append('<strong>' + feature + ' → ' + parameter + '</strong>');
        $li.append('<div><em>Default:</em> ' + defaultValue + '</div>');
        $li.append('<div>' + description + '</div>');
  
        $list.append($li);
      }
    });
  
    $table.replaceWith($list);
    scrollToAnchor(anchor);
  });
  