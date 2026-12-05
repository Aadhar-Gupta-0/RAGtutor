# Precalculus 2e, Section 8.5: Polar Form of Complex Numbers

Chapter 8: Further Applications of Trigonometry

In this section, you will:
- Plot complex numbers in the complex plane.
- Find the absolute value of a complex number.
- Write complex numbers in polar form.
- Convert a complex number from polar to rectangular form.
- Find products of complex numbers in polar form.
- Find quotients of complex numbers in polar form.
- Find powers of complex numbers in polar form.
- Find roots of complex numbers in polar form.

“God made the integers; all else is the work of man.” This rather famous quote by nineteenth-century German mathematician Leopold Kronecker sets the stage for this section on the polar form of a complex number. Complex numbers were invented by people and represent over a thousand years of continuous investigation and struggle by mathematicians such as Pythagoras, Descartes, De Moivre, Euler, Gauss, and others. Complex numbers answered questions that for centuries had puzzled the greatest minds in science.

We first encountered complex numbers in Complex Numbers. In this section, we will focus on the mechanics of working with complex numbers: translation of complex numbers from polar form to rectangular form and vice versa, interpretation of complex numbers in the scheme of applications, and application of De Moivre’s Theorem.

## Plotting Complex Numbers in the Complex Plane

Plotting a complex number a + bi is similar to plotting a real number, except that the horizontal axis represents the real part of the number, a, and the vertical axis represents the imaginary part of the number, bi.

**How To:**

Given a complex number a + bi, plot it in the complex plane.

1. Label the horizontal axis as the real axis and the vertical axis as the imaginary axis.
2. Plot the point in the complex plane by moving a units in the horizontal direction and b units in the vertical direction.

**Example 1.**

*Problem:*

Plot the complex number 2 − 3i in the complex plane.

*Solution:*

From the origin, move two units in the positive horizontal direction and three units in the negative vertical direction. See the figure.

[Figure: Plot of 2-3i in the complex plane (2 along the real axis, -3 along the imaginary axis).]

**Try It:**

*Problem:*

Plot the point 1 + 5i in the complex plane.

*Solution:*

[Figure: Plot of 1+5i in the complex plane (1 along the real axis, 5 along the imaginary axis).]

## Finding the Absolute Value of a Complex Number

The first step toward working with a complex number in polar form is to find the absolute value. The absolute value of a complex number is the same as its magnitude, or |z|. It measures the distance from the origin to a point in the plane. For example, the graph of z = 2 + 4i, in the figure, shows |z|.

[Figure: Plot of 2 + 4i in the complex plane and its magnitude, |z| = rad 2 squared + 4 squared = rad 4 + 16 = rad 20 = 2 rad 5.]

**Absolute Value of a Complex Number:**

Given z = x + yi, a complex number, the absolute value of z is defined as

    |z| = sqrt(x^2 + y^2)

It is the distance from the origin to the point (x,y).

Notice that the absolute value of a real number gives the distance of the number from 0, while the absolute value of a complex number gives the distance of the number from the origin, (0, 0).

**Example 2.**

*Problem:*

Find the absolute value of z = sqrt(5) − i.

*Solution:*

Using the formula, we have

    |z| = sqrt(x^2 + y^2); |z| = sqrt((sqrt(5))^2 + (− 1)^2); |z| = sqrt(5 + 1); |z| = sqrt(6)

See the figure.

[Figure: Plot of z=(rad5 - i) in the complex plane and its magnitude rad6.]

**Try It:**

*Problem:*

Find the absolute value of the complex number z = 12 − 5i.

*Solution:*

13

**Example 3.**

*Problem:*

Given z = 3 − 4i, find |z|.

*Solution:*

Using the formula, we have

    |z| = sqrt(x^2 + y^2); |z| = sqrt((3)^2 + (− 4)^2); |z| = sqrt(9 + 16); |z| = sqrt(25); |z| = 5

The absolute value z is 5. See the figure.

[Figure: Plot of (3-4i) in the complex plane and its magnitude |z| =5.]

**Try It:**

*Problem:*

Given z = 1 − 7i, find |z|.

*Solution:*

|z| = sqrt(50) = 5sqrt(2)

## Writing Complex Numbers in Polar Form

The polar form of a complex number expresses a number in terms of an angle θ and its distance from the origin r. Given a complex number in rectangular form expressed as z = x + yi, we use the same conversion formulas as we do to write the number in trigonometric form:

    x = rcos θ; y = rsin θ; r = sqrt(x^2 + y^2)

We review these relationships in the figure.

[Figure: Triangle plotted in the complex plane (x axis is real, y axis is imaginary). Base is along the x/real axis, height is some y/imaginary value in Q 1, and hypotenuse r extends from origin to that point (x+yi) in Q 1. The angle at the origin is theta. There is an arc going through (x+yi).]

We use the term modulus to represent the absolute value of a complex number, or the distance from the origin to the point (x,y). The modulus, then, is the same as r, the radius in polar form. We use θ to indicate the angle of direction (just as with polar coordinates). Substituting, we have

    z = x + yi; z = rcos θ + (rsin θ)i; z = r(cos θ + isin θ)

**Polar Form of a Complex Number:**

Writing a complex number in polar form involves the following conversion formulas:

    x = rcos θ; y = rsin θ; r = sqrt(x^2 + y^2)

Making a direct substitution, we have

    z = x + yi; z = (rcos θ) + i(rsin θ); z = r(cos θ + isin θ)

where r is the modulus and θ is the argument. We often use the abbreviation r cis θ to represent r(cos θ + isin θ).

**Example 4.**

*Problem:*

Express the complex number 4i using polar coordinates.

*Solution:*

On the complex plane, the number z = 4i is the same as z = 0 + 4i. Writing it in polar form, we have to calculate r first.

    r = sqrt(x^2 + y^2); r = sqrt(0^2 + 4^2); r = sqrt(16); r = 4

Next, we look at x. If x = rcos θ, and x = 0, then θ = π/2. In polar coordinates, the complex number z = 0 + 4i can be written as z = 4(cos(π/2) + isin(π/2)) or 4 cis (π/2). See the figure.

[Figure: Plot of z=4i in the complex plane, also shows that the in polar coordinate it would be (4,pi/2).]

**Try It:**

*Problem:*

Express z = 3i as r cis θ in polar form.

*Solution:*

z = 3(cos(π/2) + isin(π/2))

**Example 5.**

*Problem:*

Find the polar form of − 4 + 4i.

*Solution:*

First, find the value of r.

    r = sqrt(x^2 + y^2); r = sqrt((− 4)^2 + (4^2)); r = sqrt(32); r = 4sqrt(2)

Find the angle θ using the formula:

    cos θ = x/r; cos θ = (− 4)/(4sqrt(2)); cos θ = − 1/sqrt(2); θ = cos^(− 1)(− 1/sqrt(2)) = 3π/4

Thus, the solution is 4sqrt(2) cis (3π/4).

**Try It:**

*Problem:*

Write z = sqrt(3) + i in polar form.

*Solution:*

z = 2(cos(π/6) + isin(π/6))

## Converting a Complex Number from Polar to Rectangular Form

Converting a complex number from polar form to rectangular form is a matter of evaluating what is given and using the distributive property. In other words, given z = r(cos θ + isin θ), first evaluate the trigonometric functions cos θ and sin θ. Then, multiply through by r.

**Example 6.**

*Problem:*

Convert the polar form of the given complex number to rectangular form:

    z = 12(cos(π/6) + isin(π/6))

*Solution:*

We begin by evaluating the trigonometric expressions.

    cos(π/6) = sqrt(3)/2 and sin(π/6) = 1/2

After substitution, the complex number is

    z = 12(sqrt(3)/2 + 1/2i)

We apply the distributive property:

    z = 12(sqrt(3)/2 + 1/2i); = (12)sqrt(3)/2 + (12)1/2i; = 6sqrt(3) + 6i

The rectangular form of the given point in complex form is 6sqrt(3) + 6i.

**Example 7.**

*Problem:*

Find the rectangular form of the complex number given r = 13 and tan θ = 5/12. Assume the number is in the first quadrant.

*Solution:*

If tan θ = 5/12, and tan θ = y/x, we first confirm r = sqrt(x^2 + y^2) = sqrt(12^2 + 5^2) = 13 . We then find cos θ = x/r and sin θ = y/r.

    z = 13(cos θ + isin θ); = 13(12/13 + 5/13i); = 12 + 5i

The rectangular form of the given number in complex form is 12 + 5i.

**Try It:**

*Problem:*

Convert the complex number to rectangular form:

    z = 4(cos11π/6 + isin11π/6)

*Solution:*

z = 2sqrt(3) − 2i

## Finding Products of Complex Numbers in Polar Form

Now that we can convert complex numbers to polar form we will learn how to perform operations on complex numbers in polar form. For the rest of this section, we will work with formulas developed by French mathematician Abraham De Moivre (1667-1754). These formulas have made working with products, quotients, powers, and roots of complex numbers much simpler than they appear. The rules are based on multiplying the moduli and adding the arguments.

**Products of Complex Numbers in Polar Form:**

If z_1 = r_1(cos θ_1 + isin θ_1) and z_2 = r_2(cos θ_2 + isin θ_2), then the product of these numbers is given as:

    z_1z_2 = r_1r_2[cos(θ_1 + θ_2) + isin(θ_1 + θ_2)]; z_1z_2 = r_1r_2 cis (θ_1 + θ_2)

Notice that the product calls for multiplying the moduli and adding the angles.

**Example 8.**

*Problem:*

Find the product of z_1z_2, given z_1 = 4(cos(80°) + isin(80°)) and z_2 = 2(cos(145°) + isin(145°)).

*Solution:*

Follow the formula

    z_1z_2 = 4 ⋅ 2[cos(80° + 145°) + isin(80° + 145°)]; z_1z_2 = 8[cos(225°) + isin(225°)]; z_1z_2 = 8[cos(5π/4) + isin(5π/4)]; z_1z_2 = 8[ − sqrt(2)/2 + i(− sqrt(2)/2)]; z_1z_2 = − 4sqrt(2) − 4isqrt(2)

## Finding Quotients of Complex Numbers in Polar Form

The quotient of two complex numbers in polar form is the quotient of the two moduli and the difference of the two arguments.

**Quotients of Complex Numbers in Polar Form:**

If z_1 = r_1(cos θ_1 + isin θ_1) and z_2 = r_2(cos θ_2 + isin θ_2), then the quotient of these numbers is

    z_1/z_2 = r_1/r_2[cos(θ_1 − θ_2) + isin(θ_1 − θ_2)], z_2 ≠ 0; z_1/z_2 = r_1/r_2 cis (θ_1 − θ_2), z_2 ≠ 0

Notice that the moduli are divided, and the angles are subtracted.

**How To:**

Given two complex numbers in polar form, find the quotient.

1. Divide r_1/r_2.
2. Find θ_1 − θ_2.
3. Substitute the results into the formula: z = r(cos θ + isin θ). Replace r with r_1/r_2, and replace θ with θ_1 − θ_2.
4. Calculate the new trigonometric expressions and multiply through by r.

**Example 9.**

*Problem:*

Find the quotient of z_1 = 2(cos(213°) + isin(213°)) and z_2 = 4(cos(33°) + isin(33°)).

*Solution:*

Using the formula, we have

    z_1/z_2 = 2/4[cos(213° − 33°) + isin(213° − 33°)]; z_1/z_2 = 1/2[cos(180°) + isin(180°)]; z_1/z_2 = 1/2[ − 1 + 0i]; z_1/z_2 = − 1/2 + 0i; z_1/z_2 = − 1/2

**Try It:**

*Problem:*

Find the product and the quotient of z_1 = 2sqrt(3)(cos(150°) + isin(150°)) and z_2 = 2(cos(30°) + isin(30°)).

*Solution:*

z_1z_2 = − 4sqrt(3);z_1/z_2 = − sqrt(3)/2 + 3/2i

## Finding Powers of Complex Numbers in Polar Form

Finding powers of complex numbers is greatly simplified using De Moivre’s Theorem. It states that, for a positive integer n,z^n is found by raising the modulus to the n th power and multiplying the argument by n. It is the standard method used in modern mathematics.

**De Moivre’s Theorem:**

If z = r(cos θ + isin θ) is a complex number, then

    z^n = r^n[cos(nθ) + isin(nθ)]; z^n = r^n cis (nθ)

where n
is a positive integer.

**Example 10.**

*Problem:*

Evaluate the expression (1 + i)^5 using De Moivre’s Theorem.

*Solution:*

Since De Moivre’s Theorem applies to complex numbers written in polar form, we must first write (1 + i) in polar form. Let us find r.

    r = sqrt(x^2 + y^2); r = sqrt((1)^2 + (1)^2); r = sqrt(2)

Then we find θ. Using the formula tan θ = y/x gives

    tan θ = 1/1; tan θ = 1; θ = π/4

Use De Moivre’s Theorem to evaluate the expression.

    (a + bi)^n = r^n[cos(nθ) + isin(nθ)]; (1 + i)^5 = (sqrt(2))^5[cos(5 ⋅ π/4) + isin(5 ⋅ π/4)]; (1 + i)^5 = 4sqrt(2)[cos(5π/4) + isin(5π/4)]; (1 + i)^5 = 4sqrt(2)[ − sqrt(2)/2 + i(− sqrt(2)/2)]; (1 + i)^5 = − 4 − 4i

## Finding Roots of Complex Numbers in Polar Form

To find the nth root of a complex number in polar form, we use the n th Root Theorem or De Moivre’s Theorem and raise the complex number to a power with a rational exponent. There are several ways to represent a formula for finding n th roots of complex numbers in polar form.

**The nth Root Theorem:**

To find the n th root of a complex number in polar form, use the formula given as

    z^(1/n) = r^(1/n)[cos(θ/n + 2kπ/n) + isin(θ/n + 2kπ/n)]

where k = 0, 1, 2, 3, . . . , n − 1. We add 2kπ/n to θ/n in order to obtain the periodic roots.

**Example 11.**

*Problem:*

Evaluate the cube roots of z = 8(cos(2π/3) + isin(2π/3)).

*Solution:*

We have

    z^(1/3) = 8^(1/3)[cos((2π/3)/3 + 2kπ/3) + isin((2π/3)/3 + 2kπ/3)]; z^(1/3) = 2[cos(2π/9 + 2kπ/3) + isin(2π/9 + 2kπ/3)]

There will be three roots: k = 0, 1, 2. When k = 0, we have

    z^(1/3) = 2(cos(2π/9) + isin(2π/9))

When k = 1, we have

    z^(1/3) = 2[cos(2π/9 + 6π/9) + isin(2π/9 + 6π/9)] Add (2(1)π)/3 to each angle.; z^(1/3) = 2(cos(8π/9) + isin(8π/9))

When k = 2, we have

    z^(1/3) = 2[cos(2π/9 + 12π/9) + isin(2π/9 + 12π/9)] Add (2(2)π)/3 to each angle.; z^(1/3) = 2(cos(14π/9) + isin(14π/9))

Remember to find the common denominator to simplify fractions in situations like this one. For k = 1, the angle simplification is

    (2π/3)/3 + (2(1)π)/3 = 2π/3(1/3) + (2(1)π)/3(3/3); = 2π/9 + 6π/9; = 8π/9

**Try It:**

*Problem:*

Find the four fourth roots of 16(cos(120°) + isin(120°)).

*Solution:*

z_0 = 2(cos(30°) + isin(30°))

z_1 = 2(cos(120°) + isin(120°))

z_2 = 2(cos(210°) + isin(210°))

z_3 = 2(cos(300°) + isin(300°))

## Key Concepts

- Complex numbers in the form a + bi are plotted in the complex plane similar to the way rectangular coordinates are plotted in the rectangular plane. Label the x-axis as the real axis and the y-axis as the imaginary axis. See .
- The absolute value of a complex number is the same as its magnitude. It is the distance from the origin to the point: |z| = sqrt(a^2 + b^2). See and .
- To write complex numbers in polar form, we use the formulas x = rcos θ,y = rsin θ, and r = sqrt(x^2 + y^2). Then, z = r(cos θ + isin θ). See and .
- To convert from polar form to rectangular form, first evaluate the trigonometric functions. Then, multiply through by r. See and .
- To find the product of two complex numbers, multiply the two moduli and add the two angles. Evaluate the trigonometric functions, and multiply using the distributive property. See .
- To find the quotient of two complex numbers in polar form, find the quotient of the two moduli and the difference of the two angles. See .
- To find the power of a complex number z^n, raise r to the power n, and multiply θ by n. See .
- Finding the roots of a complex number is the same as raising a complex number to a power, but using a rational exponent. See .
