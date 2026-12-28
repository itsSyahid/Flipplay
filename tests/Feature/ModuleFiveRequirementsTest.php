<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ModuleFiveRequirementsTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_always_creates_a_user_and_rejects_role_input(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Regular User',
            'email' => 'regular@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $this->postJson('/api/auth/register', [
            'name' => 'Role Escalation Attempt',
            'email' => 'role@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'creator',
        ])->assertUnprocessable();

        $this->assertDatabaseMissing('users', ['email' => 'role@example.com']);
    }

    public function test_database_seeder_creates_a_repeatable_creator_account(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseHas('users', [
            'email' => 'creator@example.com',
            'role' => 'creator',
        ]);
        $this->assertSame(1, User::where('email', 'creator@example.com')->count());

        $this->postJson('/api/auth/login', [
            'email' => 'creator@example.com',
            'password' => 'password',
        ])->assertOk()
            ->assertJsonPath('user.role', 'creator');
    }

    public function test_logout_invalidates_the_bearer_token(): void
    {
        $user = User::factory()->create();
        $token = $this->tokenFor($user);

        $this->withJwtToken($token)->getJson('/api/auth/me')->assertOk();
        $this->withJwtToken($token)->postJson('/api/auth/logout')->assertOk();
        $this->withJwtToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_refresh_and_me_require_a_valid_token(): void
    {
        $user = User::factory()->create();
        $token = $this->tokenFor($user);

        $this->withoutJwtToken()
            ->getJson('/api/auth/me')
            ->assertUnauthorized();

        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertUnauthorized();

        $refreshedToken = $this->withJwtToken($token)
            ->postJson('/api/auth/refresh')
            ->assertOk()
            ->json('access_token');

        $this->withJwtToken($refreshedToken)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id);
    }

    public function test_public_catalog_and_authenticated_collection_routes(): void
    {
        $media = Media::create([
            'title' => 'Public Catalog Entry',
            'type' => 'anime',
        ]);
        $user = User::factory()->create();
        $token = $this->tokenFor($user);

        $this->getJson('/api/media')
            ->assertOk()
            ->assertJsonPath('data.0.id', $media->id);
        $this->getJson("/api/media/{$media->id}")->assertOk();
        $this->getJson('/api/media/999999')->assertNotFound();

        $this->withoutJwtToken()
            ->getJson('/api/my/collection')
            ->assertUnauthorized();

        $this->withJwtToken($token)
            ->getJson('/api/my/collection')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->withJwtToken($token)
            ->postJson("/api/my/collection/{$media->id}")
            ->assertCreated();

        $this->withJwtToken($token)
            ->getJson('/api/my/collection')
            ->assertOk()
            ->assertJsonPath('data.0.id', $media->id);

        $this->withJwtToken($token)
            ->deleteJson("/api/my/collection/{$media->id}")
            ->assertOk();
    }

    public function test_creator_can_upload_and_manage_owned_media_only(): void
    {
        Storage::fake('public');

        $creator = User::factory()->create(['role' => 'creator']);
        $otherCreator = User::factory()->create(['role' => 'creator']);
        $user = User::factory()->create();

        $creatorToken = $this->tokenFor($creator);
        $otherCreatorToken = $this->tokenFor($otherCreator);
        $userToken = $this->tokenFor($user);

        $this->withoutJwtToken()
            ->getJson('/api/creator/studio/media')
            ->assertUnauthorized();

        $this->withJwtToken($creatorToken)
            ->getJson('/api/auth/me')
            ->assertJsonPath('user.id', $creator->id)
            ->assertJsonPath('user.role', 'creator');

        $this->withJwtToken($userToken)
            ->getJson('/api/creator/studio/media')
            ->assertForbidden();

        $uploadResponse = $this->withJwtToken($creatorToken)
            ->postJson('/api/creator/studio/media', [
                'title' => 'Creator Upload',
                'type' => 'anime',
                'file' => UploadedFile::fake()->image('cover.jpg'),
            ]);

        $uploadResponse->assertCreated()
            ->assertJsonPath('data.title', 'Creator Upload');

        $this->assertStringContainsString('/storage/media/', $uploadResponse->json('data.file_url'));

        $media = Media::where('title', 'Creator Upload')->firstOrFail();
        $this->assertNotNull($media->file_path);
        Storage::disk('public')->assertExists($media->file_path);

        $this->withJwtToken($creatorToken)
            ->patchJson("/api/creator/studio/media/{$media->id}", [
                'title' => 'Updated Upload',
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Updated Upload');

        $this->withJwtToken($otherCreatorToken)
            ->deleteJson("/api/creator/studio/media/{$media->id}")
            ->assertForbidden();

        $this->withJwtToken($creatorToken)
            ->deleteJson("/api/creator/studio/media/{$media->id}")
            ->assertOk();

        Storage::disk('public')->assertMissing($media->file_path);
        $this->assertDatabaseMissing('media', ['id' => $media->id]);
    }

    public function test_creator_upload_rejects_unsupported_file_types(): void
    {
        $creator = User::factory()->create(['role' => 'creator']);
        $token = $this->tokenFor($creator);

        $this->withJwtToken($token)
            ->postJson('/api/creator/studio/media', [
                'title' => 'Invalid Upload',
                'type' => 'anime',
                'file' => UploadedFile::fake()->create('malware.exe', 1, 'application/octet-stream'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('file');
    }

    public function test_creator_upload_rejects_files_over_50_mb(): void
    {
        $creator = User::factory()->create(['role' => 'creator']);
        $token = $this->tokenFor($creator);

        $this->withJwtToken($token)
            ->postJson('/api/creator/studio/media', [
                'title' => 'Oversized Upload',
                'type' => 'anime',
                'file' => UploadedFile::fake()->create('too-large.pdf', 51201, 'application/pdf'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('file');
    }

    private function withJwtToken(string $token): static
    {
        $this->app['auth']->forgetGuards();
        $this->app['tymon.jwt']->unsetToken();

        return $this->withToken($token);
    }

    private function withoutJwtToken(): static
    {
        $this->app['auth']->forgetGuards();
        $this->app['tymon.jwt']->unsetToken();

        return $this->withoutHeader('Authorization');
    }

    private function tokenFor(User $user): string
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertOk()
            ->assertJsonPath('user.id', $user->id);

        return $response->json('access_token');
    }
}
