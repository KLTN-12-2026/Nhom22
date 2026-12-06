package com.do_an_tot_nghiep.k28.common.exception;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.metadata.ContainerDescriptor;
import jakarta.validation.metadata.ElementDescriptor;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.core.type.classreading.SimpleMetadataReaderFactory;

class DtoValidationMessagesTest {
    @Test
    void dtoConstraintsDeclareLocalizedMessages() throws Exception {
        var resolver = new PathMatchingResourcePatternResolver();
        var reader = new SimpleMetadataReaderFactory(resolver);
        List<String> defaults = new ArrayList<>();
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            Validator validator = factory.getValidator();
            var resources = resolver.getResources("classpath*:com/do_an_tot_nghiep/k28/**/dto/**/*.class");
            assertThat(resources).isNotEmpty();
            for (var resource : resources) {
                String name = reader.getMetadataReader(resource).getClassMetadata().getClassName();
                Class<?> dto = Class.forName(name, false, getClass().getClassLoader());
                var descriptor = validator.getConstraintsForClass(dto);
                check(descriptor, name, defaults);
                descriptor.getConstrainedProperties().forEach(property ->
                        check(property, name + "." + property.getPropertyName(), defaults));
            }
        }
        assertThat(defaults).isEmpty();
    }

    private void check(ElementDescriptor descriptor, String location, List<String> defaults) {
        descriptor.getConstraintDescriptors().forEach(constraint -> {
            if (constraint.getMessageTemplate().startsWith("{jakarta.validation.constraints.")) {
                defaults.add(location + " " + constraint.getMessageTemplate());
            }
        });
        if (descriptor instanceof ContainerDescriptor container) {
            container.getConstrainedContainerElementTypes().forEach(element -> check(element, location, defaults));
        }
    }
}
