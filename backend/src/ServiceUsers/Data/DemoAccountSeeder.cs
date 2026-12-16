using Microsoft.EntityFrameworkCore;
using ServiceUsers.Data.Entities;
using ServiceUsers.Services;
using StudentPass.Contracts;

namespace ServiceUsers.Data;

/// <summary>
/// Учебный аккаунт для входа в админку: логин admin, пароль admin.
/// Фронт подставляет email admin@studentpass.local.
/// </summary>
public static class DemoAccountSeeder
{
    public const string AdminEmail = "admin@studentpass.local";
    public const string AdminPassword = "admin";

    public static async Task EnsureAsync(AppDbContext db, PasswordHasher hasher, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var user = await db.Users.FirstOrDefaultAsync(x => x.Email == AdminEmail, cancellationToken);

        if (user is null)
        {
            db.Users.Add(new User
            {
                Email = AdminEmail,
                PasswordHash = hasher.Hash(AdminPassword),
                FullName = "Администратор",
                Role = UserRole.Admin,
                IsActive = true,
                CreatedAt = now,
                UpdatedAt = now
            });
        }
        else
        {
            user.PasswordHash = hasher.Hash(AdminPassword);
            user.FullName = string.IsNullOrWhiteSpace(user.FullName) ? "Администратор" : user.FullName;
            user.Role = UserRole.Admin;
            user.IsActive = true;
            user.DeletedAt = null;
            user.UpdatedAt = now;
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
