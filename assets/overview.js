/* Progressive enhancement: all primary overview content is available without JS. */
(() => {
  const steps = {
    route: {
      file: 'ColumbiaGorgeTrails/urls.py',
      title: 'Choose the function for this address.',
      description: 'The parent project adds /ColumbiaGorgeTrails/. The app’s trails/<int:pk>/ route captures 5 as pk and selects views.trail_details.',
      code: "path('trails/<int:pk>/',\n     views.trail_details,\n     name='details')"
    },
    view: {
      file: 'ColumbiaGorgeTrails/views.py · trail_details',
      title: 'Coordinate the work for this request.',
      description: 'The view loads the saved trail, prepares map coordinates and saved facts, collects confirmed source records, and asks Django to render the details template.',
      code: 'def trail_details(request, pk):\n    trail = get_object_or_404(\n        Trail.objects.select_related(\n            \'trailhead\'), pk=pk)\n    map_data = build_trail_map_data(trail)\n    # Prepare context, then render…'
    },
    model: {
      file: 'ColumbiaGorgeTrails/models.py · Trail',
      title: 'Retrieve the stored trail and its relationship.',
      description: 'Trail describes the saved record. Its manager builds a database query; select_related includes the optional trailhead in the same query. get_object_or_404 returns the record or raises Http404, which Django turns into a 404 response.',
      code: "# The view receives pk=5 from the URL.\ntrail = get_object_or_404(\n    Trail.objects.select_related('trailhead'),\n    pk=pk,\n)"
    },
    context: {
      file: 'ColumbiaGorgeTrails/views.py · render context',
      title: 'Name the values the template can use.',
      description: 'A context dictionary gives the template the trail, prepared map data, saved facts, and confirmed source records. The template can refer to each value by its dictionary key.',
      code: "{\n    'trail': trail,\n    'map_data': map_data,\n    'saved_trail_facts': get_saved_trail_facts(trail),\n    'confirmed_source_records': confirmed_source_records,\n}"
    },
    template: {
      file: 'templates/ColumbiaGorgeTrails/details.html',
      title: 'Turn those values into a page.',
      description: 'The details template extends the shared base, displays the trail’s fields, and serializes map data with Django’s json_script filter for JavaScript to read.',
      code: '<h2 id="trail-details-title">\n    {{ trail.name }}\n</h2>\n\n{{ map_data|json_script:"trail-map-data" }}'
    },
    response: {
      file: 'Django → browser',
      title: 'Return the HTML and initialize the map.',
      description: 'render() produces the HTML response. The browser displays it and loads the page’s styles and scripts. Leaflet draws saved geometry and requests the chosen background tiles.',
      code: "# context contains the prepared values.\nreturn render(\n    request,\n    'ColumbiaGorgeTrails/details.html',\n    context,\n)\n# Browser displays HTML, then runs page scripts."
    }
  };
  const buttons = [...document.querySelectorAll('[data-step]')];
  const fields = ['file', 'title', 'description', 'code'];
  buttons.forEach(button => button.addEventListener('click', () => {
    const step = steps[button.dataset.step];
    if (!step) return;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    fields.forEach(field => {
      const target = document.getElementById(`step-${field}`);
      if (target) target.textContent = step[field];
    });
  }));

  const navLinks = [...document.querySelectorAll('.sidebar nav a')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -65% 0px' });
    navLinks.forEach(link => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observer.observe(section);
    });
  }
})();
