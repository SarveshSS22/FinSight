package com.finsight.user_service.service;

import com.finsight.user_service.dto.CategoryRequest;
import com.finsight.user_service.dto.CategoryResponse;
import com.finsight.user_service.entity.Category;
import com.finsight.user_service.entity.User;
import com.finsight.user_service.repository.CategoryRepository;
import com.finsight.user_service.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryService(CategoryRepository categoryRepository, UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public CategoryResponse createCategory(String email, CategoryRequest request) {
        User user = getUserByEmail(email);
        String trimmedName = request.name().trim();
        String normalizedType = request.type().trim().toUpperCase();

        if (categoryRepository.existsByUserIdAndNameIgnoreCaseAndType(user.getId(), trimmedName, normalizedType)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
        }

        Category category = new Category();
        category.setUserId(user.getId());
        category.setName(trimmedName);
        category.setType(normalizedType);

        Category saved = categoryRepository.save(category);
        return toResponse(saved);
    }

    public List<CategoryResponse> getUserCategories(String email) {
        User user = getUserByEmail(email);
        return categoryRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public void deleteCategory(String email, UUID categoryId) {
        User user = getUserByEmail(email);
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        categoryRepository.delete(category);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
            category.getId(),
            category.getName(),
            category.getType(),
            category.getCreatedAt()
        );
    }
}