"""Apply the Nov 2026 SEO audit's coverage rules to existing data.

Thrissur offers AC, refrigerator and washing machine only; TV is Kannur-only. Kochi was not
audited, so it keeps everything except TV until the client confirms its list. Districts that
already have services set are left alone, so admin edits are never overwritten.
"""

from django.db import migrations

THRISSUR = ["ac-service", "refrigerator-repair", "washing-machine-repair"]
NOT_IN = {"kochi": ["tv-service"]}
ALSO_SERVING = {
    "kannur": ["Pinarayi", "Kuthuparamba", "Anjarakandy", "Azhikode", "Chakkarakkal", "Mambram", "Kottiyur"],
    "thrissur": ["Wadakkanchery", "Kodakara", "Chelakkara", "Kodungallur", "Chavakkad"],
}


def apply(apps, schema_editor):
    District = apps.get_model("catalog", "District")
    Service = apps.get_model("catalog", "Service")
    ServiceArea = apps.get_model("catalog", "ServiceArea")

    for district in District.objects.all():
        if not district.services.exists():
            if district.slug == "thrissur":
                offered = Service.objects.filter(slug__in=THRISSUR)
            else:
                offered = Service.objects.exclude(slug__in=NOT_IN.get(district.slug, []))
            district.services.set(offered)
        if not district.also_serving and district.slug in ALSO_SERVING:
            district.also_serving = ALSO_SERVING[district.slug]
            district.save(update_fields=["also_serving"])

        offered_ids = district.services.values_list("pk", flat=True)
        ServiceArea.objects.filter(town__district=district, is_published=True).exclude(
            service_id__in=offered_ids
        ).update(is_published=False)


class Migration(migrations.Migration):
    dependencies = [("catalog", "0003_district_services_and_indexing")]

    operations = [migrations.RunPython(apply, migrations.RunPython.noop)]
