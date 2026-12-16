using Microsoft.EntityFrameworkCore;
using ServiceUsers.Data.Entities;
using ServiceUsers.Services;
using StudentPass.Contracts;

namespace ServiceUsers.Data;

/// <summary>
/// Учебные аккаунты: admin/admin, partner/partner, manager/manager.
/// Фронт подставляет почту вида login@studentpass.local.
/// Примеры скидок создаются один раз и дальше не перезаписываются.
/// </summary>
public static class DemoAccountSeeder
{
    public const string AdminEmail = "admin@studentpass.local";
    public const string AdminPassword = "admin";
    public const string PartnerEmail = "partner@studentpass.local";
    public const string PartnerPassword = "partner";
    public const string ManagerEmail = "manager@studentpass.local";
    public const string ManagerPassword = "manager";

    public static async Task EnsureAsync(AppDbContext db, PasswordHasher hasher, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        await EnsureUserAsync(db, hasher, AdminEmail, AdminPassword, "Администратор", UserRole.Admin, now, cancellationToken);
        await EnsureUserAsync(db, hasher, PartnerEmail, PartnerPassword, "Демо-партнёр", UserRole.Partner, now, cancellationToken);
        await EnsureUserAsync(db, hasher, ManagerEmail, ManagerPassword, "Демо-менеджер", UserRole.Manager, now, cancellationToken);
        await db.SaveChangesAsync(cancellationToken);

        var entertainment = await EnsureCategoryAsync(db, "Развлечения", cancellationToken);
        var books = await EnsureCategoryAsync(db, "Книги", cancellationToken);
        var education = await EnsureCategoryAsync(db, "Образование", cancellationToken);
        var telecom = await EnsureCategoryAsync(db, "Связь", cancellationToken);
        var finance = await EnsureCategoryAsync(db, "Финансы", cancellationToken);
        var transport = await EnsureCategoryAsync(db, "Транспорт", cancellationToken);

        var partner = await db.Partners.FirstOrDefaultAsync(x => x.UserEmail == PartnerEmail, cancellationToken);
        if (partner is null)
        {
            partner = new Partner
            {
                UserEmail = PartnerEmail,
                CompanyName = "StudentPass Demo",
                Description = "Учебные примеры студенческих скидок",
                IsApproved = true,
                AdsLimit = 15,
                CreatedAt = now,
                UpdatedAt = now
            };
            db.Partners.Add(partner);
        }
        else if (partner.AdsLimit < 15)
        {
            partner.AdsLimit = 15;
            partner.UpdatedAt = now;
        }

        await db.SaveChangesAsync(cancellationToken);

        var assigned = await db.ManagerAssignments.AnyAsync(
            x => x.ManagerEmail == ManagerEmail && x.PartnerId == partner.Id,
            cancellationToken);
        if (!assigned)
        {
            db.ManagerAssignments.Add(new ManagerAssignment
            {
                ManagerEmail = ManagerEmail,
                PartnerId = partner.Id,
                CreatedAt = now
            });
        }

        await ReplaceUntouchedForeignDemosAsync(db, cancellationToken);

        var existingTitles = await db.Ads
            .Where(x => x.PartnerEmail == PartnerEmail)
            .Select(x => x.Title)
            .ToListAsync(cancellationToken);
        var endDate = now.AddYears(1);
        foreach (var offer in RussianDemos(entertainment, books, education, telecom, finance, transport))
        {
            if (existingTitles.Contains(offer.Title)) continue;
            db.Ads.Add(DemoAd(offer.Title, offer.Description, offer.Percent, offer.Url, offer.Priority, offer.Category, endDate, now));
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static readonly (string Title, string Url)[] RetiredForeignDemos =
    [
        ("Adobe Creative Cloud", "https://www.adobe.com/creativecloud/buy/students.html"),
        ("Figma Education", "https://www.figma.com/education/"),
        ("JetBrains All Products", "https://www.jetbrains.com/community/education/"),
        ("ChatGPT Plus", "https://openai.com/chatgpt/pricing/"),
        ("Microsoft 365 Education", "https://www.microsoft.com/education/products/office"),
        ("Cursor Pro", "https://cursor.com/students")
    ];

    private static async Task ReplaceUntouchedForeignDemosAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        var titles = RetiredForeignDemos.Select(x => x.Title).ToArray();
        var ads = await db.Ads
            .Where(x => x.PartnerEmail == PartnerEmail && titles.Contains(x.Title))
            .ToListAsync(cancellationToken);

        foreach (var ad in ads)
        {
            var original = RetiredForeignDemos.First(x => x.Title == ad.Title);
            if (ad.Url == original.Url)
            {
                db.Ads.Remove(ad);
            }
        }
    }

    private static IEnumerable<(string Title, string Description, int Percent, string Url, int Priority, Category Category)> RussianDemos(
        Category entertainment,
        Category books,
        Category education,
        Category telecom,
        Category finance,
        Category transport)
    {
        yield return ("Яндекс Плюс", "Кинопоиск, Яндекс Музыка и кешбэк по подписке Плюс дешевле для студентов.", 40, "https://plus.yandex.ru/", 12, entertainment);
        yield return ("VK Музыка", "Подписка на VK Музыку со скидкой для студентов.", 30, "https://music.vk.com/", 11, entertainment);
        yield return ("Литрес", "Скидка на книги и аудиокниги Литрес для учёбы и чтения.", 20, "https://www.litres.ru/", 10, books);
        yield return ("МТС", "Скидка на молодёжный тариф МТС при подтверждении учёбы.", 15, "https://mts.ru/", 9, telecom);
        yield return ("Карта москвича", "Бесплатный проезд в метро и наземном транспорте Москвы для студентов очной формы.", 100, "https://www.mos.ru/", 8, transport);
        yield return ("Т-Банк", "Дебетовая карта Т-Банка для молодёжи: обслуживание без комиссии.", 100, "https://www.tbank.ru/", 7, finance);
        yield return ("Яндекс Практикум", "Скидка на курсы Яндекс Практикума для студентов.", 15, "https://practicum.yandex.ru/", 6, education);
        yield return ("Иви", "Скидка на подписку Иви: фильмы и сериалы без рекламы.", 25, "https://www.ivi.ru/", 5, entertainment);
        yield return ("Нетология", "Скидка на онлайн-курсы Нетологии для студентов.", 20, "https://netology.ru/", 4, education);
        yield return ("РЖД", "Льгота на проезд для студентов: скидка на билеты РЖД.", 50, "https://www.rzd.ru/", 3, transport);
        yield return ("СберКарта", "Молодёжная СберКарта: бесплатное обслуживание для студентов.", 100, "https://www.sberbank.ru/ru/person/bank_cards/debit", 2, finance);
        yield return ("МегаФон", "Скидка на тариф МегаФона для студентов.", 15, "https://www.megafon.ru/", 1, telecom);
    }

    private static async Task EnsureUserAsync(
        AppDbContext db,
        PasswordHasher hasher,
        string email,
        string password,
        string fullName,
        UserRole role,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => x.Email == email, cancellationToken);
        if (user is null)
        {
            user = new User
            {
                Email = email,
                CreatedAt = now
            };
            db.Users.Add(user);
        }

        user.PasswordHash = hasher.Hash(password);
        user.FullName = string.IsNullOrWhiteSpace(user.FullName) ? fullName : user.FullName;
        user.Role = role;
        user.IsActive = true;
        user.DeletedAt = null;
        user.UpdatedAt = now;
    }

    private static async Task<Category> EnsureCategoryAsync(AppDbContext db, string name, CancellationToken cancellationToken)
    {
        var category = await db.Categories.FirstOrDefaultAsync(x => x.Name == name, cancellationToken);
        if (category is not null)
        {
            return category;
        }

        category = new Category { Name = name, IsCustom = false };
        db.Categories.Add(category);
        return category;
    }

    private static Ad DemoAd(
        string title,
        string description,
        int percent,
        string url,
        int priority,
        Category category,
        DateTime endDate,
        DateTime now)
    {
        return new Ad
        {
            PartnerEmail = PartnerEmail,
            Title = title,
            Description = description,
            DiscountPercent = percent,
            Url = url,
            Address = "Онлайн",
            EndDate = endDate,
            IsActive = true,
            Prioritet = priority,
            CreatedAt = now,
            UpdatedAt = now,
            Categories = new List<Category> { category }
        };
    }
}
